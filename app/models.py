import datetime
from sqlalchemy import JSON, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, ConfigDict
from app.database import Base

# ==========================================
# SQLALCHEMY DATABASE MODELS
# ==========================================

class PredictionRecord(Base):
    __tablename__ = "predictions"

    id: Mapped[int] = mapped_column(primary_key=True)
    district: Mapped[str] = mapped_column(index=True)
    final_jjas: Mapped[float]
    final_annual: Mapped[float]
    risk_class: Mapped[int]

class AlertRecord(Base):
    __tablename__ = "alerts"

    id: Mapped[int] = mapped_column(primary_key=True)
    district: Mapped[str] = mapped_column(index=True)
    alert_level: Mapped[str] 
    message: Mapped[str]
    helpline: Mapped[Optional[str]] = mapped_column(nullable=True)

class AgentRunLog(Base):
    __tablename__ = "agent_run_logs"

    id: Mapped[int] = mapped_column(primary_key=True)
    run_id: Mapped[str] = mapped_column(unique=True, index=True)
    district: Mapped[str] = mapped_column(index=True)
    status: Mapped[str]
    coordinator_summary: Mapped[str]
    execution_chain: Mapped[List[Dict[str, Any]]] = mapped_column(JSON) 
    created_at: Mapped[datetime.datetime] = mapped_column(DateTime, default=datetime.datetime.utcnow)

# ==========================================
# PYDANTIC RESPONSE MODELS
# ==========================================

class PredictionResponse(BaseModel):
    id: int
    district: str
    risk_class: int
    
    model_config = ConfigDict(from_attributes=True)

class AlertResponse(BaseModel):
    id: int
    district: str
    alert_level: str
    message: str
    
    model_config = ConfigDict(from_attributes=True)

class AgentRunLogResponse(BaseModel):
    id: int
    run_id: str
    district: str
    status: str
    coordinator_summary: str
    execution_chain: list
    created_at: datetime.datetime

    model_config = ConfigDict(from_attributes=True)