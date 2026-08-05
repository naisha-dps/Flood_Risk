from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from typing import Optional
from sqlalchemy.orm import Session


from app.database import get_db
from app import models

router = APIRouter()

class AlertRequest(BaseModel):
    district_name: str = Field(..., description="Target district for emergency alert")
    alert_level: str = Field(..., description="Severity level: 'WARNING', 'CRITICAL', or 'EVACUATE'")
    message: str = Field(..., description="Detailed emergency warning message for residents")
    helpline_number: Optional[str] = Field(None, description="Optional emergency contact number")


@router.post("/")
async def create_emergency_alert(payload: AlertRequest, db: Session = Depends(get_db)):
    try:
        level = payload.alert_level.upper()
        valid_levels = ["WARNING", "CRITICAL", "EVACUATE"]
        
        if level not in valid_levels:
            raise HTTPException(
                status_code=400, 
                detail=f"Invalid alert level '{payload.alert_level}'. Allowed levels are: {valid_levels}"
            )
        
        helpline = payload.helpline_number if payload.helpline_number else "1077 (National Disaster Helpline)"
        

        new_alert = models.AlertRecord(
            district=payload.district_name,
            alert_level=level,
            message=payload.message,
            helpline=helpline
        )
        

        db.add(new_alert)       
        db.commit()             
        db.refresh(new_alert)  

        return {
            "status": "success",
            "broadcast_sent": True,
            "database_id": new_alert.id,
            "alert_details": {
                "district": new_alert.district,
                "severity_level": new_alert.alert_level,
                "headline": f"OFFICIAL DISASTER ALERT: {new_alert.district.upper()}",
                "body": new_alert.message,
                "contact_helpline": new_alert.helpline
            }
        }
    except HTTPException:

        raise
    except Exception as e:

        raise HTTPException(status_code=500, detail=f"Failed to create alert: {str(e)}")


@router.get("/{zone_id}")
async def get_alerts_by_zone(zone_id: str, db: Session = Depends(get_db)):
    try:


        past_alerts = db.query(models.AlertRecord).filter(models.AlertRecord.district == zone_id).all()
        

        if not past_alerts:
            raise HTTPException(
                status_code=404, 
                detail=f"No alerts found for zone: {zone_id}"
            )
        

        return {
            "status": "success",
            "zone": zone_id,
            "total_alerts": len(past_alerts),
            "history": past_alerts
        }
    except HTTPException:

        raise
    except Exception as e:

        raise HTTPException(status_code=500, detail=f"Failed to fetch alerts: {str(e)}")