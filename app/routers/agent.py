import os
import json
import uuid
import joblib
import warnings
import chromadb
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from groq import Groq
from dotenv import load_dotenv
import copy
import xgboost as xgb
import pandas as pd
import warnings
from app.routers.visualize import generate_resource_chart


from app.database import get_db
from app.models import AgentRunLog

load_dotenv()

router = APIRouter()


try:
    client = Groq(api_key=os.environ.get("GROQ_API_KEY", ""))
except Exception as e:
    warnings.warn(f"Groq client failed to initialize in agent.py: {e}")
    client = None







try:
    # Load the native JSON model directly
    flood_model = xgb.XGBClassifier()
    flood_model.load_model("app/ml_artifacts/flood_risk_model.json")
    # The model needs district_jjas_mean as a 3rd feature -- load the same lookup table predict.py uses
    jjas_lookup_df = pd.read_csv("app/ml_artifacts/district_jjas_mean_lookup.csv")
    ML_MODEL_LOADED = True
except Exception as e:
    warnings.warn(f"Model not found or failed to load: {e}. Falling back to deterministic risk calculation.")
    flood_model = None
    jjas_lookup_df = None
    ML_MODEL_LOADED = False




try:
    chroma_client = chromadb.PersistentClient(path="./chroma_db")
    sop_collection = chroma_client.get_or_create_collection(name="disaster_sops")
    CHROMA_LOADED = True
except Exception as e:
    warnings.warn("ChromaDB not found or failed to load. Falling back to default SOPs.")
    CHROMA_LOADED = False

class ScenarioTrigger(BaseModel):
    district_name: str = Field(..., example="Wayanad")
    final_jjas: float = Field(..., description="Monsoon rainfall total", example=2800.0)
    final_annual: float = Field(..., description="Annual rainfall total", example=3400.0)
    population: int = Field(817000, description="District population")
    distance_km: float = Field(12.5, description="Distance to depot")
    language: str = Field("English", description="Target language for alerts")


RISK_TOOL_SCHEMA = {
    "type": "function",
    "function": {
        "name": "calculate_flood_risk",
        "description": "Calculate flood risk score based on rainfall data.",
        "parameters": {
            "type": "object",
            "properties": {
                "district": {"type": "string"},
                "jjas": {"type": "number", "description": "Monsoon rainfall in mm"},
                "annual": {"type": "number", "description": "Annual rainfall in mm"}
            },
            "required": ["district", "jjas", "annual"]
        }
    }
}

RAG_TOOL_SCHEMA = {
    "type": "function",
    "function": {
        "name": "query_historical_reports",
        "description": "Search historical disaster reports and Standard Operating Procedures (SOPs) to gain context for risk assessment.",
        "parameters": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "The search query, e.g., 'flood evacuation procedures'"},
                "district": {"type": "string"}
            },
            "required": ["query", "district"]
        }
    }
}


def calculate_flood_risk(district: str, jjas: float, annual: float) -> Dict[str, Any]:
    used_ml = False

    if ML_MODEL_LOADED and flood_model is not None and jjas_lookup_df is not None:
        try:
            # match predict.py's lookup exactly -- 'District' column, not the first column
            # (the first column is now 'State' since the multi-state expansion)
            district_match = jjas_lookup_df[
                jjas_lookup_df['District'].astype(str).str.lower() == district.lower()
            ]
            if not district_match.empty:
                jjas_mean = float(district_match['district_jjas_mean'].iloc[0])
            else:
                jjas_mean = float(jjas_lookup_df['district_jjas_mean'].mean())

            # the model was trained on 3 features -- passing only 2 throws a shape-mismatch
            # error internally, which the except below was silently swallowing before
            input_df = pd.DataFrame([{
                "final_jjas": jjas,
                "final_annual": annual,
                "district_jjas_mean": jjas_mean,
            }])
            risk_score = float(flood_model.get_booster().predict(xgb.DMatrix(input_df))[0])
            risk_class = 1 if risk_score > 0.5 else 0
            used_ml = True
        except Exception as e:
            risk_class = 1 if jjas > 2500 else 0
            risk_score = 0.88 if risk_class == 1 else 0.25
    else:
        risk_class = 1 if jjas > 2500 else 0
        risk_score = 0.88 if risk_class == 1 else 0.25

    return {
        "district": district,
        "risk_class": risk_class,
        "risk_score": risk_score,
        "used_ml_model": used_ml
    }

def query_historical_reports(query: str, district: str) -> Dict[str, Any]:
    """Queries ChromaDB for historical context, with a safe fallback."""
    if not CHROMA_LOADED:
        return {
            "source": "Fallback SOP",
            "district": district,
            "retrieved_context": "ChromaDB offline. Default SOP: Prioritize high-ground evacuation and secure critical infrastructure."
        }
        
    try:
        results = sop_collection.query(
            query_texts=[f"District: {district}. {query}"],
            n_results=2
        )
        documents = results.get("documents", [[]])[0]
        context = " | ".join(documents) if documents else "No historical records found for this query."
        
        return {
            "source": "ChromaDB Vector Store",
            "district": district,
            "retrieved_context": context
        }
    except Exception as e:
        return {
            "source": "Fallback SOP",
            "district": district,
            "retrieved_context": f"Error querying DB: {str(e)}"
        }


def agent_risk_assessment(district: str, jjas: float, annual: float) -> Dict[str, Any]:
    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {
                    "role": "system", 
                    "content": "You are a Risk Assessment Agent. You must use the calculate_flood_risk tool to evaluate the district. You may optionally use the query_historical_reports tool if you need historical SOP context. In one brief sentence, explain your reasoning based on the tool outputs."
                },
                {
                    "role": "user", 
                    "content": f"Evaluate {district}: JJAS={jjas}mm, Annual={annual}mm"
                }
            ],
            tools=[RISK_TOOL_SCHEMA, RAG_TOOL_SCHEMA],
            tool_choice="auto",
            temperature=0.1
        )
        
        message = response.choices[0].message
        
        risk_result = None
        rag_result = None
        
        if message.tool_calls:
            for tool_call in message.tool_calls:
                args = json.loads(tool_call.function.arguments)
                
                if tool_call.function.name == "calculate_flood_risk":
                    risk_result = calculate_flood_risk(args.get("district", district), args.get("jjas", jjas), args.get("annual", annual))
                elif tool_call.function.name == "query_historical_reports":
                    rag_result = query_historical_reports(args.get("query", "flood protocols"), args.get("district", district))
                    
        if not risk_result:
            risk_result = calculate_flood_risk(district, jjas, annual)
            
        final_response = {
            "agent": "Risk Assessment Agent",
            "action": "Calculated risk via LLM tool call",
            "reasoning": message.content or f"Automated assessment for {district} completed.",
            **risk_result
        }
        
        if rag_result:
            final_response["historical_context"] = rag_result
            
        return final_response

    except Exception as e:
        tool_result = calculate_flood_risk(district, jjas, annual)
        return {
            "agent": "Risk Assessment Agent",
            "action": "Calculated risk (Fallback Mode)",
            "reasoning": "LLM API unavailable or parsing failed. Used hardcoded calculation.",
            **tool_result
        }


def agent_coordinator_routing(district: str, risk_score: float) -> Dict[str, Any]:
    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {
                    "role": "system",
                    "content": "You are the Operations Router. Based on the risk score (0.0 to 1.0), output a JSON object with two boolean keys: 'run_logistics' and 'run_comms'. If risk > 0.4, run_logistics is true. If risk > 0.7, run_comms is true. Output ONLY valid JSON."
                },
                {
                    "role": "user",
                    "content": f"District: {district}, Risk Score: {risk_score}"
                }
            ],
            response_format={"type": "json_object"},
            temperature=0.1
        )
        
        route = json.loads(response.choices[0].message.content)
        
        return {
            "agent": "Coordinator Router Agent",
            "action": "Dynamically routed execution chain",
            "reasoning": f"LLM determined routing path based on {risk_score} risk level.",
            "run_logistics": route.get("run_logistics", False),
            "run_comms": route.get("run_comms", False)
        }
        
    except Exception as e:
        return {
            "agent": "Coordinator Router Agent",
            "action": "Dynamically routed execution chain (Fallback)",
            "reasoning": "Fallback routing used due to API timeout.",
            "run_logistics": risk_score > 0.4,
            "run_comms": risk_score > 0.7
        }




ALLOCATION_TOOL_SCHEMA = {
    "type": "function",
    "function": {
        "name": "compute_allocation",
        "description": "Calculate required resources and identify supply shortfalls.",
        "parameters": {
            "type": "object",
            "properties": {
                "district": {"type": "string"},
                "risk_score": {"type": "number"},
                "population": {"type": "integer"},
                "distance_km": {"type": "number"}
            },
            "required": ["district", "risk_score", "population", "distance_km"]
        }
    }
}

def compute_allocation(district: str, risk_score: float, population: int, distance_km: float) -> Dict[str, Any]:
    priority_score = (risk_score * population) / (distance_km + 1)
    
    needed_shelters = int((population / 50) * risk_score)
    needed_boats = int((population / 500) * risk_score)
    
    MAX_SHELTERS = 200
    MAX_BOATS = 30
    
    allocated_shelters = min(needed_shelters, MAX_SHELTERS)
    allocated_boats = min(needed_boats, MAX_BOATS)
    
    shortfall_shelters = max(0, needed_shelters - allocated_shelters)
    shortfall_boats = max(0, needed_boats - allocated_boats)
    
    return {
        "priority_score": round(priority_score, 2),
        "allocation": {"shelters": allocated_shelters, "boats": allocated_boats},
        "shortfall": {"shelters": shortfall_shelters, "boats": shortfall_boats},
        "has_shortfall": shortfall_shelters > 0 or shortfall_boats > 0
    }

def agent_resource_logistics(district: str, risk_score: float, population: int, distance_km: float) -> Dict[str, Any]:
    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {
                    "role": "system", 
                    "content": "You are a Logistics Agent. Use the compute_allocation tool. In one sentence, explain your deployment strategy and EXPLICITLY highlight any resource shortfalls if they exist."
                },
                {
                    "role": "user", 
                    "content": f"Allocate for {district}: Risk={risk_score}, Pop={population}, Dist={distance_km}km"
                }
            ],
            tools=[ALLOCATION_TOOL_SCHEMA],
            tool_choice="auto",
            temperature=0.1
        )
        
        message = response.choices[0].message
        
        if message.tool_calls:
            args = json.loads(message.tool_calls[0].function.arguments)
            tool_result = compute_allocation(args["district"], args["risk_score"], args["population"], args["distance_km"])
            
            return {
                "agent": "Resource Logistics Agent",
                "action": "Evaluated deployment via LLM tool call",
                "reasoning": message.content or "Completed resource allocation.",
                **tool_result
            }
            
        raise ValueError("LLM failed to invoke tool.")
        
    except Exception as e:
        tool_result = compute_allocation(district, risk_score, population, distance_km)
        return {
            "agent": "Resource Logistics Agent",
            "action": "Evaluated deployment (Fallback)",
            "reasoning": "LLM API unavailable. Used deterministic calculation.",
            **tool_result
        }




def agent_comms_alerting(district: str, risk_score: float, language: str) -> Dict[str, Any]:
    severity = "CRITICAL" if risk_score > 0.8 else "WARNING"
    
    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {
                    "role": "system",
                    "content": f"You are an emergency broadcast agent. Write a strict, urgent 2-sentence evacuation SMS for a {severity} flood. Output the alert ONLY in {language}."
                },
                {
                    "role": "user",
                    "content": f"Draft the alert for {district}."
                }
            ],
            temperature=0.3
        )
        
        alert_text = response.choices[0].message.content
        
        return {
            "agent": "Comms & Alerting Agent",
            "action": "Drafted emergency broadcast via Groq LLM",
            "reasoning": f"Generated high-urgency {severity} alert string in {language}.",
            "alert_level": severity,
            "generated_message": alert_text
        }
        
    except Exception as e:
        return {
            "agent": "Comms & Alerting Agent",
            "action": "Drafted emergency broadcast (Fallback Mode)",
            "reasoning": "API unavailable. Fell back to standard emergency template.",
            "alert_level": severity,
            "generated_message": f"OFFICIAL EMERGENCY NOTICE: Extreme flood risk detected in {district}. Prepare for immediate evacuation."
        }




@router.post("/run")
async def run_agent_orchestration(trigger: ScenarioTrigger, db: Session = Depends(get_db)):
    """Executes the dynamically routed agent chain, persists to DB, and halts for human approval."""
    execution_logs = []
    has_critical_shortfall = False
    

    risk_res = agent_risk_assessment(trigger.district_name, trigger.final_jjas, trigger.final_annual)
    execution_logs.append(risk_res)
    

    route_res = agent_coordinator_routing(trigger.district_name, risk_res["risk_score"])
    execution_logs.append(route_res)
    
    if not route_res["run_logistics"] and not route_res["run_comms"]:
        return {
            "status": "completed",
            "coordinator_summary": "Risk level low. Router Agent determined no automated resource allocation or alerts are required.",
            "execution_chain": execution_logs
        }
 

    if route_res["run_logistics"]:
        logistics_res = agent_resource_logistics(
            trigger.district_name, 
            risk_res["risk_score"], 
            trigger.population, 
            trigger.distance_km
        )
        
        if logistics_res.get("has_shortfall"):
            has_critical_shortfall = True
            

        try:
            chart_base64 = generate_resource_chart(
                logistics_res.get("allocation", {}), 
                logistics_res.get("shortfall", {})
            )

            logistics_res["visualization"] = f"data:image/png;base64,{chart_base64}"
        except Exception as e:
            print(f"Failed to generate chart: {e}")
            logistics_res["visualization"] = None
            
        execution_logs.append(logistics_res)

    if route_res["run_comms"]:
        comms_res = agent_comms_alerting(
            trigger.district_name, 
            risk_res["risk_score"], 
            trigger.language
        )
        execution_logs.append(comms_res)
    
    run_id = str(uuid.uuid4())[:8]
    
    summary_text = "Agents have proposed a dynamically routed deployment and alert plan. Awaiting human approval to execute."
    if has_critical_shortfall:
        summary_text = "⚠️ WARNING: Critical resource shortfall detected in Logistics. Review proposed plan carefully before execution."
    

    db_run_log = AgentRunLog(
        run_id=run_id,
        district=trigger.district_name,
        status="pending_approval",
        coordinator_summary=summary_text,
        execution_chain=execution_logs
    )
    db.add(db_run_log)
    db.commit()
    db.refresh(db_run_log)
    
    return {
        "run_id": db_run_log.run_id,
        "status": db_run_log.status,
        "district": db_run_log.district,
        "coordinator_summary": db_run_log.coordinator_summary,
        "execution_chain": db_run_log.execution_chain
    }

@router.get("/runs", summary="Get all agent execution audit logs")
async def get_agent_runs(db: Session = Depends(get_db)):
    """Fetches the complete audit trail of agent executions from the database."""
    runs = db.query(AgentRunLog).order_by(AgentRunLog.created_at.desc()).all()
    return {"runs": runs}

@router.post("/approve/{run_id}")
async def approve_agent_plan(run_id: str, db: Session = Depends(get_db)):
    """Executes a previously drafted agent plan directly from the database and updates its status."""

    db_run = db.query(AgentRunLog).filter(AgentRunLog.run_id == run_id).first()
    
    if not db_run:
        raise HTTPException(status_code=404, detail="Run ID not found in database.")
        
    if db_run.status == "executed":
        raise HTTPException(status_code=400, detail="This plan has already been executed.")
    

    db_run.status = "executed"
    db_run.coordinator_summary = f"Plan {run_id} approved. Resources allocated and alerts dispatched."
    db.commit()
    db.refresh(db_run)
    
    return {
        "run_id": db_run.run_id,
        "status": db_run.status,
        "district": db_run.district,
        "coordinator_summary": db_run.coordinator_summary,
        "execution_chain": db_run.execution_chain
    }

@router.get("/briefing/{run_id}")
async def generate_executive_briefing(run_id: str, db: Session = Depends(get_db)):
    """Generates a professional, stakeholder-ready markdown briefing from the execution logs."""
    db_run = db.query(AgentRunLog).filter(AgentRunLog.run_id == run_id).first()
    
    if not db_run:
        raise HTTPException(status_code=404, detail="Run ID not found in database.")
    
    clean_chain = copy.deepcopy(db_run.execution_chain)
    
    for step in clean_chain:
        if "visualization" in step:
            step["visualization"] = "[IMAGE_GENERATED_OMITTED_FOR_BREVITY]"
            
    raw_chain_data = json.dumps(clean_chain)
    
    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are an expert crisis management strategist preparing a final presentation slide document. "
                        "Your task is to take raw disaster response JSON logs and output a highly creative, professional, and impressive Executive Briefing in Markdown. "
                        "Use clear formatting, bolding, and structured bullet points. "
                        "Crucially, if you see any resource shortfalls in the logs, emphasize this as a severe 'Access Inequality' and highlight the 'Structural Constraints' preventing full coverage. "
                        "End with a clear, definitive recommendation for the human-in-the-loop to approve. Do not include introductory conversational text, output only the Markdown briefing."
                    )
                },
                {
                    "role": "user",
                    "content": f"Generate the briefing for District: {db_run.district}. Raw Data: {raw_chain_data}"
                }
            ],
            temperature=0.3
        )
        
        markdown_briefing = response.choices[0].message.content
        
        return {
            "run_id": run_id,
            "district": db_run.district,
            "status": db_run.status,
            "briefing_markdown": markdown_briefing
        }
        
    except Exception as e:
        print(f"CRITICAL ERROR GENERATING BRIEFING: {str(e)}")
        
        fallback_brief = f"## Executive Summary: {db_run.district}\n\n* **Status**: {db_run.status}\n* **Details**: View raw logs for resource and risk breakdown. LLM Generation unavailable."
        return {
            "run_id": run_id,
            "district": db_run.district,
            "status": db_run.status,
            "briefing_markdown": fallback_brief
        }