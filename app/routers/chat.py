import os
import json
import re
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import chromadb
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

router = APIRouter(
    prefix="/api/v1/chat",
    tags=["RAG Chatbot"]
)


def extract_leaked_tool_call(content: str):
    """Detect a tool call the model wrote as literal text instead of using
    Groq's structured tool_calls field, and parse it out."""
    if not content:
        return None
    match = re.search(r'<function=(\w+)>\s*(\{.*?\})\s*</function>', content, re.DOTALL)
    if match:
        try:
            return match.group(1), json.loads(match.group(2))
        except json.JSONDecodeError:
            return None
    return None

try:
    groq_client = Groq(api_key=os.environ.get("GROQ_API_KEY"))
except Exception as e:
    print(f"Warning: Groq client failed to initialize. Did you set the API key? Error: {e}")
    groq_client = None

try:
    chroma_client = chromadb.PersistentClient(path="./chroma_db")
    collection = chroma_client.get_or_create_collection(name="disaster_docs")
    CHROMA_LOADED = True
except Exception as e:
    print(f"Warning: ChromaDB failed to load in chat.py: {e}. RAG search will use a fallback response.")
    collection = None
    CHROMA_LOADED = False


class ChatRequest(BaseModel):
    query: str



def search_disaster_docs(search_query: str) -> dict:
    """Queries the Chroma vector store and returns the context and sources."""
    if not CHROMA_LOADED or collection is None:
        return {
            "context": "Vector database is offline. Default guidance: follow standard evacuation and shelter protocols.",
            "sources": [],
        }
    try:
        results = collection.query(
            query_texts=[search_query],
            n_results=3 # Grab the top 3 most relevant chunks
        )
        
        if results["documents"] and len(results["documents"][0]) > 0:
            context = " ".join(results["documents"][0])
            sources = results["documents"][0]
        else:
            context = "No relevant documents found."
            sources = []
            
        return {"context": context, "sources": sources}
    except Exception as e:
        return {"context": f"Database error: {str(e)}", "sources": []}



RAG_TOOL_SCHEMA = {
    "type": "function",
    "function": {
        "name": "search_disaster_docs",
        "description": "Search the disaster response database for guidelines, past incidents, and protocols.",
        "parameters": {
            "type": "object",
            "properties": {
                "search_query": {
                    "type": "string",
                    "description": "The optimized search query to look up in the vector database."
                }
            },
            "required": ["search_query"]
        }
    }
}



@router.post("/")
async def chat_with_docs(request: ChatRequest):
    if groq_client is None:
        fallback_result = search_disaster_docs(request.query)
        return {
            "status": "success (no-llm fallback)",
            "answer": fallback_result["context"],
            "sources_used": fallback_result["sources"],
            "agent_action": "Groq client unavailable (no/invalid API key). Returned raw retrieved context without LLM synthesis."
        }
    try:
       
        messages = [
            {
                "role": "system", 
                "content": "You are the Disaster Response Intelligence Platform AI. Use the search_disaster_docs tool to retrieve information. Answer using ONLY the retrieved context. If you don't know, say so. Do not hallucinate."
            },
            {
                "role": "user", 
                "content": request.query
            }
        ]
        
        response = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            tools=[RAG_TOOL_SCHEMA],
            tool_choice="auto",
            temperature=0.1
        )

        message = response.choices[0].message

        leaked_call = None if message.tool_calls else extract_leaked_tool_call(message.content)

        if message.tool_calls:
            tool_call = message.tool_calls[0]
            args = json.loads(tool_call.function.arguments)


            tool_result = search_disaster_docs(args["search_query"])


            messages.append(message)
            messages.append({
                "role": "tool",
                "tool_call_id": tool_call.id,
                "name": tool_call.function.name,
                "content": json.dumps({"retrieved_context": tool_result["context"]})
            })

            final_response = groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=messages,
                temperature=0.2
            )

            return {
                "status": "success",
                "answer": final_response.choices[0].message.content,
                "sources_used": tool_result["sources"],
                "agent_action": f"LLM actively searched database for: '{args['search_query']}'"
            }

        elif leaked_call:
            function_name, leaked_args = leaked_call
            search_query = leaked_args.get("search_query", request.query)

            tool_result = search_disaster_docs(search_query)

            # Don't re-inject the malformed <function=...> text into the conversation --
            # that risks the follow-up completion echoing the same broken pattern back.
            messages.append({
                "role": "user",
                "content": (
                    f"[Tool `{function_name}` was called with query '{search_query}'. "
                    f"Retrieved context: {tool_result['context']}]\n\n"
                    "Using ONLY the retrieved context above, answer the original question."
                ),
            })

            final_response = groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=messages,
                temperature=0.2
            )

            return {
                "status": "success",
                "answer": final_response.choices[0].message.content,
                "sources_used": tool_result["sources"],
                "agent_action": f"LLM wrote the tool call as literal text instead of a structured call; parsed and executed it for: '{search_query}'"
            }

        else:

            return {
                "status": "success",
                "answer": message.content,
                "sources_used": [],
                "agent_action": "LLM answered directly without tool invocation."
            }

    except Exception as e:
        
        print(f"Agentic loop failed, falling back to standard RAG: {e}")
        fallback_result = search_disaster_docs(request.query)
        
        try:
            system_prompt = f"""You are the Disaster Response Intelligence Platform AI. 
            Answer the user's question using ONLY the provided context below.
            
            CONTEXT:
            {fallback_result['context']}"""

            fallback_completion = groq_client.chat.completions.create(
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": request.query}
                ],
                model="llama-3.1-8b-instant",
                temperature=0.2,
            )
            
            return {
                "status": "success (fallback)",
                "answer": fallback_completion.choices[0].message.content,
                "sources_used": fallback_result["sources"],
                "agent_action": "Fallback deterministic RAG executed."
            }
            
        except Exception as fallback_err:
            raise HTTPException(status_code=500, detail=f"Critical pipeline error: {str(fallback_err)}")