from datetime import datetime
from typing import Optional
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship

from app.database import Base


class Location(Base):
    __tablename__ = "locations"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, unique=True, index=True)
    state = Column(String(50), nullable=False)  # NER States (Assam, Meghalaya, Mizoram, etc.)
    district = Column(String(50), nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    elevation = Column(Float, nullable=True, default=850.0)  # meters above sea level
    slope = Column(Float, nullable=True, default=32.0)        # average terrain slope in degrees
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    risks = relationship("LandslideRisk", back_populates="location", cascade="all, delete-orphan", order_by="desc(LandslideRisk.timestamp)")
    alerts = relationship("Alert", back_populates="location", cascade="all, delete-orphan", order_by="desc(Alert.timestamp)")
    environmental_data = relationship("EnvironmentalData", back_populates="location", cascade="all, delete-orphan", order_by="desc(EnvironmentalData.recorded_at)")


class EnvironmentalData(Base):
    __tablename__ = "environmental_data"

    id = Column(Integer, primary_key=True, index=True)
    location_id = Column(Integer, ForeignKey("locations.id"), nullable=False)
    rainfall_24h = Column(Float, nullable=False)  # mm
    rainfall_7d = Column(Float, nullable=False)   # mm
    soil_moisture = Column(Float, nullable=False) # %
    slope = Column(Float, nullable=False)         # degrees
    temperature = Column(Float, nullable=False)   # Celsius
    humidity = Column(Float, nullable=True, default=75.0) # %
    weather_condition = Column(String(50), nullable=True, default="Overcast")
    data_source = Column(String(50), nullable=False, default="simulated-demo")  # open-meteo or simulated-demo
    recorded_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    location = relationship("Location", back_populates="environmental_data")

    @property
    def location_name(self) -> Optional[str]:
        return self.location.name if self.location else None


class LandslideRisk(Base):
    __tablename__ = "landslide_risks"

    id = Column(Integer, primary_key=True, index=True)
    location_id = Column(Integer, ForeignKey("locations.id"), nullable=False)
    risk_score = Column(Float, nullable=False)
    risk_level = Column(String(20), nullable=False)  # LOW, MODERATE, HIGH, CRITICAL
    confidence = Column(Float, nullable=True, default=0.90)
    model_type = Column(String(50), nullable=True, default="hybrid_ml")  # hybrid_ml or rule_based
    contributing_factors = Column(Text, nullable=True)  # JSON-encoded factors
    timestamp = Column(DateTime, default=datetime.utcnow)

    # Relationships
    location = relationship("Location", back_populates="risks")

    @property
    def location_name(self) -> Optional[str]:
        return self.location.name if self.location else None


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    location_id = Column(Integer, ForeignKey("locations.id"), nullable=False)
    alert_level = Column(String(20), nullable=False)  # LOW, MODERATE, HIGH, CRITICAL
    message = Column(Text, nullable=False)
    triggering_factors = Column(Text, nullable=True)
    status = Column(String(20), nullable=False, default="active")  # active, acknowledged, resolved
    timestamp = Column(DateTime, default=datetime.utcnow)
    acknowledged_at = Column(DateTime, nullable=True)
    resolved_at = Column(DateTime, nullable=True)

    # Relationships
    location = relationship("Location", back_populates="alerts")

    @property
    def location_name(self) -> Optional[str]:
        return self.location.name if self.location else None


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    location_id = Column(Integer, ForeignKey("locations.id"), nullable=True)
    date_from = Column(String(30), nullable=True)
    date_to = Column(String(30), nullable=True)
    summary_text = Column(Text, nullable=False)
    critical_alerts_count = Column(Integer, default=0)
    high_risk_count = Column(Integer, default=0)
    avg_risk_score = Column(Float, default=0.0)
    generated_at = Column(DateTime, default=datetime.utcnow)

    location = relationship("Location")

    @property
    def location_name(self) -> Optional[str]:
        return self.location.name if self.location else "All Monitored Locations"
