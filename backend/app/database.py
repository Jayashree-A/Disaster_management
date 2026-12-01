import os
from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

# Determine backend base directory
BASE_DIR = Path(__file__).resolve().parent.parent

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./landslide_system.db")

# Ensure sqlite relative path always resolves to the backend directory
if DATABASE_URL.startswith("sqlite:///./"):
    rel_path = DATABASE_URL.replace("sqlite:///./", "")
    db_file_path = BASE_DIR / rel_path
    DATABASE_URL = f"sqlite:///{db_file_path.as_posix()}"

# For SQLite, check_same_thread=False is required for multithreaded FastAPI access
connect_args = {"check_same_thread": False, "timeout": 20} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """
    Dependency generator that provides a database session for a single request
    and guarantees proper closure upon completion.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def ensure_schema_migrations():
    """
    Applies schema additions (ALTER TABLE ADD COLUMN) for SQLite local development
    so existing databases are seamlessly upgraded without manual migrations.
    """
    if not DATABASE_URL.startswith("sqlite"):
        return

    with engine.connect() as conn:
        # Check and add columns to locations
        try:
            cursor = conn.execute(text("PRAGMA table_info(locations)"))
            existing_loc_cols = [row[1] for row in cursor.fetchall()]
            if "elevation" not in existing_loc_cols and existing_loc_cols:
                conn.execute(text("ALTER TABLE locations ADD COLUMN elevation FLOAT DEFAULT 850.0"))
            if "slope" not in existing_loc_cols and existing_loc_cols:
                conn.execute(text("ALTER TABLE locations ADD COLUMN slope FLOAT DEFAULT 32.0"))

            # Check and add columns to environmental_data
            cursor = conn.execute(text("PRAGMA table_info(environmental_data)"))
            existing_env_cols = [row[1] for row in cursor.fetchall()]
            if "humidity" not in existing_env_cols and existing_env_cols:
                conn.execute(text("ALTER TABLE environmental_data ADD COLUMN humidity FLOAT DEFAULT 75.0"))
            if "weather_condition" not in existing_env_cols and existing_env_cols:
                conn.execute(text("ALTER TABLE environmental_data ADD COLUMN weather_condition VARCHAR(50) DEFAULT 'Overcast'"))
            if "data_source" not in existing_env_cols and existing_env_cols:
                conn.execute(text("ALTER TABLE environmental_data ADD COLUMN data_source VARCHAR(50) DEFAULT 'simulated-demo'"))

            # Check and add columns to landslide_risks
            cursor = conn.execute(text("PRAGMA table_info(landslide_risks)"))
            existing_risk_cols = [row[1] for row in cursor.fetchall()]
            if "model_type" not in existing_risk_cols and existing_risk_cols:
                conn.execute(text("ALTER TABLE landslide_risks ADD COLUMN model_type VARCHAR(50) DEFAULT 'hybrid_ml'"))
            if "contributing_factors" not in existing_risk_cols and existing_risk_cols:
                conn.execute(text("ALTER TABLE landslide_risks ADD COLUMN contributing_factors TEXT"))

            # Check and add columns to alerts
            cursor = conn.execute(text("PRAGMA table_info(alerts)"))
            existing_alert_cols = [row[1] for row in cursor.fetchall()]
            if "triggering_factors" not in existing_alert_cols and existing_alert_cols:
                conn.execute(text("ALTER TABLE alerts ADD COLUMN triggering_factors TEXT"))
            if "status" not in existing_alert_cols and existing_alert_cols:
                conn.execute(text("ALTER TABLE alerts ADD COLUMN status VARCHAR(20) DEFAULT 'active'"))
            if "acknowledged_at" not in existing_alert_cols and existing_alert_cols:
                conn.execute(text("ALTER TABLE alerts ADD COLUMN acknowledged_at DATETIME"))
            if "resolved_at" not in existing_alert_cols and existing_alert_cols:
                conn.execute(text("ALTER TABLE alerts ADD COLUMN resolved_at DATETIME"))

            conn.commit()
        except Exception as e:
            # Table might not exist yet, create_all will create it
            pass
