"""Pydantic Request and Response Models for REST API and WebSockets.
"""
from pydantic import BaseModel, Field
from typing import Dict, List, Optional, Any

class SpeedControlRequest(BaseModel):
    multiplier: float = Field(..., ge=0.1, le=10.0, description="Simulation speed multiplier")

class EnvironmentalEventRequest(BaseModel):
    event_type: str = Field(..., description="WIND_STORM, FOOD_BLIGHT, etc.")
    duration: float = Field(default=20.0, ge=1.0, le=300.0)
    intensity: float = Field(default=1.0, ge=0.1, le=5.0)

class SaveExperimentRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None

class ConfigUpdateRequest(BaseModel):
    simulation: Optional[Dict[str, Any]] = None
    genetics: Optional[Dict[str, Any]] = None
    environment: Optional[Dict[str, Any]] = None

class CommandResponse(BaseModel):
    success: bool
    message: str
    data: Optional[Dict[str, Any]] = None
