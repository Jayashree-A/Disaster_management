from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Alert
from app.schemas import AlertResponse, AlertUpdateStatus

router = APIRouter()


@router.get(
    "",
    response_model=List[AlertResponse],
    summary="Retrieve all disaster alerts",
    description="Fetches all landslide alerts stored in the system, ordered by most recent first."
)
@router.get("/", response_model=List[AlertResponse], include_in_schema=False)
def get_alerts(status_filter: Optional[str] = None, db: Session = Depends(get_db)):
    """
    Retrieve landslide alerts with optional status filtering ('active', 'acknowledged', 'resolved').
    """
    query = db.query(Alert)
    if status_filter:
        query = query.filter(Alert.status == status_filter.lower())
    return query.order_by(Alert.timestamp.desc()).all()


@router.get(
    "/active",
    response_model=List[AlertResponse],
    summary="Retrieve active unresolved alerts"
)
def get_active_alerts(db: Session = Depends(get_db)):
    """
    Retrieve only active disaster alerts requiring immediate operational attention.
    """
    return db.query(Alert).filter(Alert.status == "active").order_by(Alert.timestamp.desc()).all()


@router.get(
    "/{alert_id}",
    response_model=AlertResponse,
    summary="Get single alert detail"
)
def get_alert_by_id(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Alert #{alert_id} not found")
    return alert


@router.patch(
    "/{alert_id}/acknowledge",
    response_model=AlertResponse,
    summary="Acknowledge an active alert"
)
def acknowledge_alert(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Alert #{alert_id} not found")

    alert.status = "acknowledged"
    alert.acknowledged_at = datetime.utcnow()
    db.commit()
    db.refresh(alert)
    return alert


@router.patch(
    "/{alert_id}/resolve",
    response_model=AlertResponse,
    summary="Mark an alert as resolved"
)
def resolve_alert(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Alert #{alert_id} not found")

    alert.status = "resolved"
    alert.resolved_at = datetime.utcnow()
    db.commit()
    db.refresh(alert)
    return alert
