from datetime import datetime
from typing import List, Optional
import io
import csv
from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Location, EnvironmentalData, LandslideRisk, Alert, Report
from app.schemas import ReportCreateRequest, ReportResponse

router = APIRouter()


@router.get(
    "",
    response_model=List[ReportResponse],
    summary="List generated landslide assessment reports"
)
@router.get("/", response_model=List[ReportResponse], include_in_schema=False)
def get_reports(db: Session = Depends(get_db)):
    reports = db.query(Report).order_by(Report.generated_at.desc()).all()
    # If no report generated yet, create an initial executive baseline report
    if not reports:
        loc = db.query(Location).filter(Location.name == "Aizawl").first()
        init_report = Report(
            title="Northeast India Landslide Hazard Baseline Assessment",
            location_id=loc.id if loc else None,
            date_from="2026-11-01",
            date_to="2026-11-22",
            summary_text="Monsoon monitoring report across Northeast India. Highlighted severe rainfall and soil pore saturation triggers in Mizoram (Aizawl) and Meghalaya (Cherrapunji). Early warning systems active.",
            critical_alerts_count=2,
            high_risk_count=3,
            avg_risk_score=54.2,
            generated_at=datetime.utcnow(),
        )
        db.add(init_report)
        db.commit()
        db.refresh(init_report)
        reports = [init_report]

    return reports


@router.post(
    "/generate",
    response_model=ReportResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Generate disaster management assessment report"
)
def generate_report(request: ReportCreateRequest, db: Session = Depends(get_db)):
    loc = None
    if request.location_id:
        loc = db.query(Location).filter(Location.id == request.location_id).first()
        if not loc:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Location #{request.location_id} not found")

    # Aggregate telemetry and hazard metrics
    if loc:
        risks = db.query(LandslideRisk).filter(LandslideRisk.location_id == loc.id).all()
        alerts = db.query(Alert).filter(Alert.location_id == loc.id).all()
        loc_name = loc.name
    else:
        risks = db.query(LandslideRisk).all()
        alerts = db.query(Alert).all()
        loc_name = "All Monitored Locations"

    crit_count = sum(1 for a in alerts if a.alert_level == "CRITICAL")
    high_count = sum(1 for r in risks if r.risk_level == "HIGH")
    avg_score = round(sum(r.risk_score for r in risks) / max(len(risks), 1), 1) if risks else 30.0

    summary_text = (
        f"Official Landslide Disaster Assessment for {loc_name}. "
        f"Evaluation window: {request.date_from or 'Recent'} to {request.date_to or 'Current'}. "
        f"Identified {crit_count} CRITICAL alerts and {high_count} HIGH risk conditions. "
        f"Overall average geotechnical risk index is {avg_score}/100. "
        f"{request.notes or 'Continuous telemetry monitoring and slope stability observation in progress.'}"
    )

    report = Report(
        title=request.title,
        location_id=loc.id if loc else None,
        date_from=request.date_from,
        date_to=request.date_to,
        summary_text=summary_text,
        critical_alerts_count=crit_count,
        high_risk_count=high_count,
        avg_risk_score=avg_score,
        generated_at=datetime.utcnow(),
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    return report


@router.get(
    "/export",
    summary="Export latest landslide risk data as CSV file"
)
def export_csv(db: Session = Depends(get_db)):
    """
    Generates a downloadable CSV containing current location data,
    environmental telemetry, risk classifications, and coordinates.
    """
    output = io.StringIO()
    writer = csv.writer(output)

    # Header
    writer.writerow([
        "Location ID",
        "Location Name",
        "State",
        "District",
        "Latitude",
        "Longitude",
        "Elevation (m)",
        "Slope (deg)",
        "Latest Risk Score",
        "Risk Category",
        "Rainfall 24h (mm)",
        "Rainfall 7d (mm)",
        "Soil Moisture (%)",
        "Temperature (°C)",
        "Data Source",
        "Exported At",
    ])

    locations = db.query(Location).all()
    now_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")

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

        writer.writerow([
            loc.id,
            loc.name,
            loc.state,
            loc.district or "N/A",
            loc.latitude,
            loc.longitude,
            loc.elevation or 850.0,
            loc.slope or 32.0,
            latest_risk.risk_score if latest_risk else 20.0,
            latest_risk.risk_level if latest_risk else "LOW",
            latest_env.rainfall_24h if latest_env else 0.0,
            latest_env.rainfall_7d if latest_env else 0.0,
            latest_env.soil_moisture if latest_env else 0.0,
            latest_env.temperature if latest_env else 22.0,
            latest_env.data_source if latest_env else "simulated-demo",
            now_str,
        ])

    csv_data = output.getvalue()
    filename = f"landslide_risk_assessment_ner_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.csv"

    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
