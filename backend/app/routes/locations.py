from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models import Location, EnvironmentalData, LandslideRisk, Alert
from app.schemas import (
    LocationResponse,
    LocationDetailResponse,
    LocationCreate,
    LocationUpdate,
    EnvironmentalDataResponse,
    RiskResponse,
    AlertResponse,
)

router = APIRouter()


@router.get(
    "",
    response_model=List[LocationResponse],
    summary="List all monitored NER locations",
    description="Returns all monitored locations enriched with their latest risk scores, hazard category, and latest rainfall."
)
@router.get("/", response_model=List[LocationResponse], include_in_schema=False)
def get_locations(db: Session = Depends(get_db)):
    """
    Retrieve monitored North Eastern Region locations with latest real-time summary indicators.
    """
    locations = db.query(Location).order_by(Location.name.asc()).all()
    results = []

    for loc in locations:
        latest_risk = (
            db.query(LandslideRisk)
            .filter(LandslideRisk.location_id == loc.id)
            .order_by(LandslideRisk.timestamp.desc())
            .first()
        )
        latest_env = (
            db.query(EnvironmentalData)
            .filter(EnvironmentalData.location_id == loc.id)
            .order_by(EnvironmentalData.recorded_at.desc())
            .first()
        )

        results.append({
            "id": loc.id,
            "name": loc.name,
            "state": loc.state,
            "district": loc.district,
            "latitude": loc.latitude,
            "longitude": loc.longitude,
            "elevation": loc.elevation or 850.0,
            "slope": loc.slope or 32.0,
            "created_at": loc.created_at,
            "latest_risk_score": latest_risk.risk_score if latest_risk else 20.0,
            "latest_risk_level": latest_risk.risk_level if latest_risk else "LOW",
            "latest_rainfall_24h": latest_env.rainfall_24h if latest_env else 10.0,
            "data_source": latest_env.data_source if latest_env else "simulated-demo",
        })

    return results


@router.get(
    "/environmental-data",
    response_model=List[EnvironmentalDataResponse],
    summary="List latest environmental readings across all stations"
)
def get_all_environmental_data(db: Session = Depends(get_db)):
    return db.query(EnvironmentalData).order_by(EnvironmentalData.recorded_at.desc()).all()


@router.get(
    "/{location_id}",
    response_model=LocationDetailResponse,
    summary="Get detailed location profile",
    description="Returns full information for a location including historical risk timeline, telemetry, and alerts."
)
def get_location_detail(location_id: int, db: Session = Depends(get_db)):
    loc = db.query(Location).filter(Location.id == location_id).first()
    if not loc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Location #{location_id} not found")

    latest_env = (
        db.query(EnvironmentalData)
        .filter(EnvironmentalData.location_id == loc.id)
        .order_by(EnvironmentalData.recorded_at.desc())
        .first()
    )
    latest_risk = (
        db.query(LandslideRisk)
        .filter(LandslideRisk.location_id == loc.id)
        .order_by(LandslideRisk.timestamp.desc())
        .first()
    )
    risk_history = (
        db.query(LandslideRisk)
        .filter(LandslideRisk.location_id == loc.id)
        .order_by(LandslideRisk.timestamp.desc())
        .limit(20)
        .all()
    )
    recent_alerts = (
        db.query(Alert)
        .filter(Alert.location_id == loc.id)
        .order_by(Alert.timestamp.desc())
        .limit(10)
        .all()
    )

    return {
        "id": loc.id,
        "name": loc.name,
        "state": loc.state,
        "district": loc.district,
        "latitude": loc.latitude,
        "longitude": loc.longitude,
        "elevation": loc.elevation or 850.0,
        "slope": loc.slope or 32.0,
        "created_at": loc.created_at,
        "latest_environmental": latest_env,
        "latest_risk": latest_risk,
        "risk_history": risk_history,
        "recent_alerts": recent_alerts,
    }


@router.post(
    "",
    response_model=LocationResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Add a new monitoring location"
)
@router.post("/", response_model=LocationResponse, status_code=status.HTTP_201_CREATED, include_in_schema=False)
def create_location(location_in: LocationCreate, db: Session = Depends(get_db)):
    # Check if duplicate name exists
    existing = db.query(Location).filter(func.lower(Location.name) == location_in.name.strip().lower()).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Location '{location_in.name}' already exists.")

    new_loc = Location(
        name=location_in.name.strip(),
        state=location_in.state.strip(),
        district=location_in.district.strip() if location_in.district else None,
        latitude=location_in.latitude,
        longitude=location_in.longitude,
        elevation=location_in.elevation or 850.0,
        slope=location_in.slope or 30.0,
    )
    db.add(new_loc)
    db.flush()

    # Create initial baseline environmental telemetry and risk evaluation
    init_env = EnvironmentalData(
        location_id=new_loc.id,
        rainfall_24h=15.0,
        rainfall_7d=40.0,
        soil_moisture=38.0,
        slope=new_loc.slope,
        temperature=23.0,
        humidity=74.0,
        weather_condition="Partly Cloudy",
        data_source="simulated-demo",
    )
    db.add(init_env)

    init_risk = LandslideRisk(
        location_id=new_loc.id,
        risk_score=18.0,
        risk_level="LOW",
        confidence=0.92,
        model_type="hybrid_ml",
    )
    db.add(init_risk)
    db.commit()
    db.refresh(new_loc)

    return {
        "id": new_loc.id,
        "name": new_loc.name,
        "state": new_loc.state,
        "district": new_loc.district,
        "latitude": new_loc.latitude,
        "longitude": new_loc.longitude,
        "elevation": new_loc.elevation,
        "slope": new_loc.slope,
        "created_at": new_loc.created_at,
        "latest_risk_score": 18.0,
        "latest_risk_level": "LOW",
        "latest_rainfall_24h": 15.0,
        "data_source": "simulated-demo",
    }


@router.put(
    "/{location_id}",
    response_model=LocationResponse,
    summary="Update monitoring location details"
)
def update_location(location_id: int, update_in: LocationUpdate, db: Session = Depends(get_db)):
    loc = db.query(Location).filter(Location.id == location_id).first()
    if not loc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Location #{location_id} not found")

    if update_in.name is not None:
        loc.name = update_in.name.strip()
    if update_in.state is not None:
        loc.state = update_in.state.strip()
    if update_in.district is not None:
        loc.district = update_in.district.strip()
    if update_in.latitude is not None:
        loc.latitude = update_in.latitude
    if update_in.longitude is not None:
        loc.longitude = update_in.longitude
    if update_in.elevation is not None:
        loc.elevation = update_in.elevation
    if update_in.slope is not None:
        loc.slope = update_in.slope

    db.commit()
    db.refresh(loc)

    latest_risk = (
        db.query(LandslideRisk)
        .filter(LandslideRisk.location_id == loc.id)
        .order_by(LandslideRisk.timestamp.desc())
        .first()
    )
    latest_env = (
        db.query(EnvironmentalData)
        .filter(EnvironmentalData.location_id == loc.id)
        .order_by(EnvironmentalData.recorded_at.desc())
        .first()
    )

    return {
        "id": loc.id,
        "name": loc.name,
        "state": loc.state,
        "district": loc.district,
        "latitude": loc.latitude,
        "longitude": loc.longitude,
        "elevation": loc.elevation,
        "slope": loc.slope,
        "created_at": loc.created_at,
        "latest_risk_score": latest_risk.risk_score if latest_risk else 20.0,
        "latest_risk_level": latest_risk.risk_level if latest_risk else "LOW",
        "latest_rainfall_24h": latest_env.rainfall_24h if latest_env else 10.0,
        "data_source": latest_env.data_source if latest_env else "simulated-demo",
    }


@router.delete(
    "/{location_id}",
    summary="Delete monitoring location",
    description="Deletes location along with cascaded risk records and alerts."
)
def delete_location(location_id: int, db: Session = Depends(get_db)):
    loc = db.query(Location).filter(Location.id == location_id).first()
    if not loc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Location #{location_id} not found")

    db.delete(loc)
    db.commit()
    return {"status": "ok", "message": f"Location #{location_id} ('{loc.name}') deleted successfully."}
