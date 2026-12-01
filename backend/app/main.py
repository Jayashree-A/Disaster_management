import os
from datetime import datetime
from contextlib import asynccontextmanager
from dotenv import load_dotenv
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import Base, engine, get_db, ensure_schema_migrations
from app.seed import seed_database
from app.models import Location, Alert
from app.schemas import HealthResponse, SystemStatusResponse
from app.routes import risk, alerts, locations, environment, analytics, reports

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Apply schema additions if existing db exists
    ensure_schema_migrations()
    # Initialize SQLite database schema
    Base.metadata.create_all(bind=engine)
    # Seed baseline North Eastern Region monitoring network
    seed_database()
    yield


app = FastAPI(
    title="AI-Based Early Warning & Landslide Risk Monitoring System in Northeast India",
    description="Operational disaster management backend for geospatial landslide monitoring, hybrid ML risk estimation, and early warnings across Northeast India.",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Configure CORS for frontend access
origins_env = os.getenv("CORS_ORIGINS", "*")
origins = [origin.strip() for origin in origins_env.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if "*" not in origins else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get(
    "/api/health",
    response_model=HealthResponse,
    tags=["Health"],
    summary="Service Health Check"
)
def health_check():
    """
    Returns the backend service health status.
    """
    return {
        "status": "ok",
        "service": "SIH26001 Landslide Risk Monitoring Backend"
    }


@app.get(
    "/api/system/status",
    response_model=SystemStatusResponse,
    tags=["Health"],
    summary="Detailed system operational status"
)
def get_system_status(db: Session = Depends(get_db)):
    """
    Returns system status, active data ingestion mode, and model version.
    """
    monitors_count = db.query(Location).count()
    active_alerts = db.query(Alert).filter(Alert.status == "active").count()

    return {
        "status": "operational",
        "service": "Landslide Hazard Early Warning System (NER)",
        "data_mode": "Live Open-Meteo & Ground Telemetry",
        "database": "SQLite (Local Dev / PostgreSQL Compatible)",
        "model_version": "v1.2-hybrid-ner",
        "active_monitors": monitors_count,
        "active_alerts": active_alerts,
        "last_sync": datetime.utcnow(),
    }


# Register all modular routes
app.include_router(locations.router, prefix="/api/locations", tags=["Locations"])
app.include_router(risk.router, prefix="/api/risk", tags=["Risk"])
app.include_router(alerts.router, prefix="/api/alerts", tags=["Alerts"])
app.include_router(environment.router, prefix="/api/environment", tags=["Environmental Data"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics"])
app.include_router(reports.router, prefix="/api/reports", tags=["Reports"])


if __name__ == "__main__":
    import uvicorn

    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("app.main:app", host=host, port=port, reload=True)
