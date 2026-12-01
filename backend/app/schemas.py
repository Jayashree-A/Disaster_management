from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, ConfigDict, Field


# --- Health & System Status ---
class HealthResponse(BaseModel):
    status: str
    service: str


class SystemStatusResponse(BaseModel):
    status: str
    service: str
    data_mode: str  # "Live Open-Meteo" or "Simulated Demo"
    database: str
    model_version: str
    active_monitors: int
    active_alerts: int
    last_sync: datetime


# --- Location Schemas ---
class LocationBase(BaseModel):
    name: str = Field(..., example="Aizawl", description="City / Region name in Northeast India")
    state: str = Field(..., example="Mizoram", description="Northeast India state")
    district: Optional[str] = Field(None, example="Aizawl", description="District")
    latitude: float = Field(..., example=23.7271, description="GPS Latitude")
    longitude: float = Field(..., example=92.7176, description="GPS Longitude")
    elevation: Optional[float] = Field(850.0, example=850.0, description="Elevation in meters")
    slope: Optional[float] = Field(32.0, example=32.0, description="Terrain slope angle in degrees")


class LocationCreate(LocationBase):
    pass


class LocationUpdate(BaseModel):
    name: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    elevation: Optional[float] = None
    slope: Optional[float] = None


class LocationResponse(LocationBase):
    id: int
    created_at: datetime
    latest_risk_score: Optional[float] = None
    latest_risk_level: Optional[str] = None
    latest_rainfall_24h: Optional[float] = None
    data_source: Optional[str] = "simulated-demo"

    model_config = ConfigDict(from_attributes=True)


# --- Environmental Data Schemas ---
class EnvironmentalDataBase(BaseModel):
    location_id: int
    rainfall_24h: float = Field(..., description="Rainfall in last 24h (mm)")
    rainfall_7d: float = Field(..., description="Cumulative 7-day rainfall (mm)")
    soil_moisture: float = Field(..., description="Soil moisture saturation (0-100%)")
    slope: float = Field(..., description="Terrain slope in degrees")
    temperature: float = Field(..., description="Temperature (°C)")
    humidity: Optional[float] = Field(75.0, description="Relative humidity (%)")
    weather_condition: Optional[str] = Field("Overcast", description="Weather condition description")
    data_source: Optional[str] = Field("simulated-demo", description="Data provider: open-meteo or simulated-demo")


class EnvironmentalDataResponse(EnvironmentalDataBase):
    id: int
    location_name: Optional[str] = None
    recorded_at: datetime

    model_config = ConfigDict(from_attributes=True)


# --- Risk & Prediction Schemas ---
class RiskPredictionRequest(BaseModel):
    location: str = Field(..., example="Aizawl", description="Monitored site or district name")
    rainfall_24h: float = Field(..., example=180, description="Rainfall in the last 24 hours in mm")
    rainfall_7d: float = Field(..., example=420, description="7-day cumulative rainfall in mm")
    soil_moisture: float = Field(..., example=82, description="Soil moisture percentage (0-100%)")
    slope: float = Field(..., example=38, description="Slope inclination in degrees (0-90°)")
    temperature: float = Field(24.0, example=24, description="Temperature in Celsius")
    model_type: Optional[str] = Field("hybrid_ml", example="hybrid_ml", description="Model engine: hybrid_ml or rule_based")


class ContributingFactor(BaseModel):
    factor: str
    value: float
    unit: str
    impact: str  # Low, Moderate, High, Critical
    weight: float
    description: str


class RiskPredictionResponse(BaseModel):
    location: str
    risk_score: float = Field(..., description="Computed risk score from 0 to 100")
    risk_level: str = Field(..., description="Risk category: LOW (0-24), MODERATE (25-49), HIGH (50-74), CRITICAL (75-100)")
    confidence: float = Field(..., description="Model confidence score (0.0 to 1.0)")
    alert_required: bool = Field(..., description="True if risk level is HIGH or CRITICAL")
    message: str = Field(..., description="Explainable physical and meteorological hazard analysis")
    model_version: str = Field("v1.2-hybrid-ner", description="Model version")
    model_type: str = Field("hybrid_ml", description="hybrid_ml or rule_based")
    contributing_factors: List[ContributingFactor] = []
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class RiskResponse(BaseModel):
    id: int
    location_id: int
    location_name: Optional[str] = None
    risk_score: float
    risk_level: str
    confidence: Optional[float] = None
    model_type: Optional[str] = "hybrid_ml"
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)


# --- Alert Schemas ---
class AlertResponse(BaseModel):
    id: int
    location_id: int
    location_name: Optional[str] = None
    alert_level: str
    message: str
    triggering_factors: Optional[str] = None
    status: str  # active, acknowledged, resolved
    timestamp: datetime
    acknowledged_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class AlertUpdateStatus(BaseModel):
    status: str = Field(..., example="acknowledged", description="acknowledged or resolved")


# --- Detailed Location Response ---
class LocationDetailResponse(LocationBase):
    id: int
    created_at: datetime
    latest_environmental: Optional[EnvironmentalDataResponse] = None
    latest_risk: Optional[RiskResponse] = None
    risk_history: List[RiskResponse] = []
    recent_alerts: List[AlertResponse] = []

    model_config = ConfigDict(from_attributes=True)


# --- Analytics Schemas ---
class AnalyticsOverviewResponse(BaseModel):
    total_locations: int
    critical_locations: int
    high_risk_locations: int
    moderate_risk_locations: int
    low_risk_locations: int
    active_alerts: int
    avg_risk_score: float
    max_rainfall_24h: float
    max_rainfall_location: str
    last_updated: datetime
    data_mode: str


class RiskDistributionItem(BaseModel):
    category: str
    count: int
    percentage: float
    color: str


class TrendDataPoint(BaseModel):
    date: str
    avg_risk: float
    avg_rainfall: float
    critical_count: int


class LocationComparisonItem(BaseModel):
    name: str
    state: str
    risk_score: float
    risk_level: str
    rainfall_24h: float
    soil_moisture: float
    slope: float


# --- Report Schemas ---
class ReportCreateRequest(BaseModel):
    title: str = Field(..., example="Northeast Monsoon Landslide Hazard Assessment")
    location_id: Optional[int] = Field(None, example=1, description="Specific location ID or None for all")
    date_from: Optional[str] = Field(None, example="2026-11-01")
    date_to: Optional[str] = Field(None, example="2026-11-22")
    notes: Optional[str] = Field(None, example="Routine monsoon inspection report")


class ReportResponse(BaseModel):
    id: int
    title: str
    location_name: Optional[str] = "All Monitored Locations"
    date_from: Optional[str] = None
    date_to: Optional[str] = None
    summary_text: str
    critical_alerts_count: int
    high_risk_count: int
    avg_risk_score: float
    generated_at: datetime

    model_config = ConfigDict(from_attributes=True)
