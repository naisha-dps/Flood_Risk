from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import desc
import pandas as pd

from app.database import get_db
from app import models
import xgboost as xgb

router = APIRouter()


class EnvironmentMetrics(BaseModel):
    district_name: str = Field(..., description="Name of the district")
    final_jjas: float = Field(..., description="Monsoon-season rainfall total")
    final_annual: float = Field(..., description="Yearly rainfall total")


@router.post("/")
async def calculate_risk(metrics: EnvironmentMetrics, request: Request, db: Session = Depends(get_db)):
    try:
        # 1. Grab the loaded models and lookup data from the app state
        model = request.app.state.model
        explainer = request.app.state.explainer
        lookup_df = request.app.state.jjas_lookup
        
        # 1.5 Look up the historical district_jjas_mean
        # Uses case-insensitive search on the first column to find the district
        # use the 'District' column explicitly -- the lookup CSV's first column is 'State' since the
        # multi-state expansion, so iloc[:, 0] was silently matching against state names and always
        # falling through to the cross-state average instead of the district's real baseline
        district_match = lookup_df[lookup_df['District'].astype(str).str.lower() == metrics.district_name.lower()]
        
        if not district_match.empty:
            jjas_mean = float(district_match['district_jjas_mean'].iloc[0])
        else:
            # Fallback to the overall average if district name isn't found / misspelled
            jjas_mean = float(lookup_df['district_jjas_mean'].mean())
            
        # 2. Format the input into a DataFrame for XGBoost (Order must match exactly!)
        input_df = pd.DataFrame([{
            "final_jjas": metrics.final_jjas,
            "final_annual": metrics.final_annual,
            "district_jjas_mean": jjas_mean
        }])
        
        # 3. Get the raw prediction probability (float between 0 and 1)
        risk_score = float(model.get_booster().predict(xgb.DMatrix(input_df))[0])
        
        # 4. Get SHAP feature contributions for explainability
        shap_values = explainer.shap_values(input_df)

        # 5. Convert probability to binary class (0 or 1) for your database schema
        predicted_risk = 1 if risk_score > 0.5 else 0
        
        new_prediction = models.PredictionRecord(
            district=metrics.district_name,
            final_jjas=metrics.final_jjas,
            final_annual=metrics.final_annual,
            risk_class=predicted_risk
        )
        
        db.add(new_prediction)
        db.commit()
        db.refresh(new_prediction)
        
        return {
            "status": "success",
            "database_id": new_prediction.id,
            "district": metrics.district_name,
            "prediction_result": {
                "risk_score_probability": risk_score,
                "risk_class": predicted_risk,
                "shap_contributions": shap_values[0].tolist(),
                "message": "Flood Risk Detected" if predicted_risk == 1 else "Normal Levels"
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")


@router.get("/{zone_id}")
async def get_prediction_history(zone_id: str, db: Session = Depends(get_db)):
    try:
        history = db.query(models.PredictionRecord)\
            .filter(models.PredictionRecord.district == zone_id)\
            .order_by(desc(models.PredictionRecord.id))\
            .all()
        
        if not history:
            raise HTTPException(
                status_code=404, 
                detail=f"No prediction history found for zone: {zone_id}"
            )
        
        return {
            "status": "success",
            "zone": zone_id,
            "total_predictions": len(history),
            "history": history
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch history: {str(e)}")