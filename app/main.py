import joblib
import pandas as pd
import xgboost as xgb
import shap  # Added SHAP import
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import zones, predict, allocate, alert

from app.database import engine
from app import models

from app.routers import zones, predict, allocate, alert, agent 

from app.routers import predict, allocate, alert, zones, chat 
models.Base.metadata.create_all(bind=engine)

@asynccontextmanager
async def lifespan(app: FastAPI):
    
    # 1. Load the model natively using XGBoost JSON
    app.state.model = xgb.XGBClassifier()
    app.state.model.load_model("app/ml_artifacts/flood_risk_model.json")
    
    # 2. Build the explainer dynamically (Bypasses the corrupted joblib file!)
    app.state.explainer = shap.TreeExplainer(app.state.model)
    
    # 3. Load the safe CSV
    app.state.jjas_lookup = pd.read_csv("app/ml_artifacts/district_jjas_mean_lookup.csv")

    yield

  
    app.state.model = None
    app.state.explainer = None
    app.state.jjas_lookup = None

app = FastAPI(
    title="Decode SIH Disaster Response API",
    description="Backend API for disaster prediction and resource allocation.",
    lifespan=lifespan,
    version="0.1.0"
)



origins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "https://frontend-azure-gamma-18.vercel.app",

]


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],  
    allow_headers=["*"],  
)

app.include_router(chat.router) 
app.include_router(agent.router, prefix="/api/v1/agent", tags=["Agent Orchestration"])

app.include_router(zones.router, prefix="/api/v1/zones", tags=["Zones"])
app.include_router(predict.router, prefix="/api/v1/predict", tags=["Prediction"])
app.include_router(allocate.router, prefix="/api/v1/allocate", tags=["Resource Allocation"])
app.include_router(alert.router, prefix="/api/v1/alert", tags=["Alerts"])
@app.get("/")
async def root():
    return {"message": "Welcome to the Disaster Response API. Go to /docs for the swagger UI."}