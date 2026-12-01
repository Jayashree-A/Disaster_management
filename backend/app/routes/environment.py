from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Location, EnvironmentalData, LandslideRisk, Alert
from app.schemas import EnvironmentalDataResponse
from app.services.environmental import environmental_service
from app.services.risk_engine import risk_engine

router = APIRouter()


@router.get(
    "/{location_id}",
    response_model=EnvironmentalDataResponse,
    summary="Get latest environmental data for a location"
)
def get_location_environment(location_id: int, db: Session = Depends(get_db)):
    loc = db.query(Location).filter(Location.id == location_id).first()
    if not loc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Location #{location_id} not found")

    latest_env = (
        db.query(EnvironmentalData)
        .filter(EnvironmentalData.location_id == location_id)
        .order_by(EnvironmentalData.recorded_at.desc())
        .first()
    )
    if not latest_env:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No environmental telemetry recorded for this location.")

    return latest_env


@router.get(
    "/{location_id}/history",
    response_model=List[EnvironmentalDataResponse],
    summary="Get historical environmental sensor readings"
)
def get_environment_history(location_id: int, limit: int = 30, db: Session = Depends(get_db)):
    loc = db.query(Location).filter(Location.id == location_id).first()
    if not loc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Location #{location_id} not found")

    return (
        db.query(EnvironmentalData)
        .filter(EnvironmentalData.location_id == location_id)
        .order_by(EnvironmentalData.recorded_at.desc())
        .limit(limit)
        .all()
    )


@router.post(
    "/sync-live",
    summary="Sync live meteorological telemetry via Open-Meteo API",
    description="Fetches live rainfall, soil moisture, and temperature for all monitored stations and re-evaluates risk."
)
def sync_live_weather(db: Session = Depends(get_db)):
    """
    Connects to Open-Meteo API (free open service) for each registered station's GPS coordinates,
    updates telemetry, recomputes risk, and raises early warnings if critical thresholds are exceeded.
    """
    locations = db.query(Location).all()
    synced_count = 0
    alerts_triggered = 0

    for loc in locations:
        weather = environmental_service.fetch_live_weather(loc.latitude, loc.longitude)

        # Store new telemetry record
        env_record = EnvironmentalData(
            location_id=loc.id,
            rainfall_24h=weather["rainfall_24h"],
            rainfall_7d=weather["rainfall_7d"],
            soil_moisture=weather["soil_moisture"],
            slope=loc.slope or 32.0,
            temperature=weather["temperature"],
            humidity=weather["humidity"],
            weather_condition=weather["weather_condition"],
            data_source=weather["data_source"],
            recorded_at=weather["recorded_at"],
        )
        db.add(env_record)

        # Re-evaluate risk
        pred = risk_engine.predict(
            location=loc.name,
            rainfall_24h=weather["rainfall_24h"],
            rainfall_7d=weather["rainfall_7d"],
            soil_moisture=weather["soil_moisture"],
            slope=loc.slope or 32.0,
            temperature=weather["temperature"],
            model_type="hybrid_ml",
        )

        risk_record = LandslideRisk(
            location_id=loc.id,
            risk_score=pred["risk_score"],
            risk_level=pred["risk_level"],
            confidence=pred["confidence"],
            model_type="hybrid_ml",
            timestamp=weather["recorded_at"],
        )
        db.add(risk_record)

        if pred["alert_required"]:
            alert = Alert(
                location_id=loc.id,
                alert_level=pred["risk_level"],
                message=pred["message"],
                triggering_factors=f"Live Sync: 24h Rain {weather['rainfall_24h']}mm, Soil {weather['soil_moisture']}%",
                status="active",
                timestamp=weather["recorded_at"],
            )
            db.add(alert)
            alerts_triggered += 1

        synced_count += 1

    db.commit()

    return {
        "status": "success",
        "synced_stations": synced_count,
        "new_alerts_triggered": alerts_triggered,
        "provider": "Open-Meteo & Ground Telemetry",
    }
