from datetime import datetime
from typing import List
import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models import Location, LandslideRisk, Alert
from app.schemas import RiskPredictionRequest, RiskPredictionResponse, RiskResponse
from app.services.risk_engine import risk_engine

router = APIRouter()


@router.post(
    "/predict",
    response_model=RiskPredictionResponse,
    summary="Predict Landslide Risk",
    description="Evaluates geotechnical and meteorological parameters to predict landslide risk score (0-100), hazard level, confidence, and alert requirements."
)
def predict_landslide_risk(request: RiskPredictionRequest, db: Session = Depends(get_db)):
    """
    Computes explainable landslide risk score using hybrid ML or rule-based engine,
    evaluates critical triggers, and automatically issues early warning alerts when risk is HIGH or CRITICAL.
    """
    # 1. Run AI / Geotechnical Risk Assessment
    result = risk_engine.predict(
        location=request.location,
        rainfall_24h=request.rainfall_24h,
        rainfall_7d=request.rainfall_7d,
        soil_moisture=request.soil_moisture,
        slope=request.slope,
        temperature=request.temperature,
        model_type=request.model_type or "hybrid_ml",
    )

    # 2. Locate or register the Location in database
    loc = db.query(Location).filter(func.lower(Location.name) == request.location.strip().lower()).first()
    if not loc:
        loc = Location(
            name=request.location.strip(),
            state="North Eastern Region",
            district="Monitored Zone",
            latitude=23.7271,
            longitude=92.7176,
            elevation=850.0,
            slope=request.slope,
        )
        db.add(loc)
        db.flush()

    # 3. Store the risk assessment log
    risk_record = LandslideRisk(
        location_id=loc.id,
        risk_score=result["risk_score"],
        risk_level=result["risk_level"],
        confidence=result["confidence"],
        model_type=result["model_type"],
        contributing_factors=json.dumps(result["contributing_factors"]),
        timestamp=datetime.utcnow(),
    )
    db.add(risk_record)

    # 4. Priority 2: When risk is HIGH or CRITICAL, automatically create/store an active alert
    if result["alert_required"]:
        trigger_summary = f"24h Rain: {request.rainfall_24h}mm | Soil Moisture: {request.soil_moisture}% | Slope: {request.slope}°"
        alert_record = Alert(
            location_id=loc.id,
            alert_level=result["risk_level"],
            message=result["message"],
            triggering_factors=trigger_summary,
            status="active",
            timestamp=datetime.utcnow(),
        )
        db.add(alert_record)

    db.commit()

    return result


@router.get(
    "",
    response_model=List[RiskResponse],
    summary="Retrieve all logged risk assessments",
    description="Fetches recent and logged landslide risk evaluations across monitored regions."
)
@router.get("/", response_model=List[RiskResponse], include_in_schema=False)
def get_risks(db: Session = Depends(get_db)):
    """
    Retrieve logged landslide risk assessments.
    """
    return db.query(LandslideRisk).order_by(LandslideRisk.timestamp.desc()).limit(100).all()


@router.get(
    "/history/{location_id}",
    response_model=List[RiskResponse],
    summary="Get risk history for a specific location"
)
def get_location_risk_history(location_id: int, db: Session = Depends(get_db)):
    loc = db.query(Location).filter(Location.id == location_id).first()
    if not loc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Location #{location_id} not found")

    return (
        db.query(LandslideRisk)
        .filter(LandslideRisk.location_id == location_id)
        .order_by(LandslideRisk.timestamp.desc())
        .limit(50)
        .all()
    )
