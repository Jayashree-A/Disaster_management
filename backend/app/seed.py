from datetime import datetime, timedelta
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import Location, EnvironmentalData, LandslideRisk, Alert, Report


def seed_database():
    """
    Seeds the SQLite database with comprehensive North Eastern Region (NER)
    locations covering all 8 states, environmental readings, and initial risk/alert records.
    """
    db: Session = SessionLocal()
    try:
        if db.query(Location).first() is not None:
            return  # Data already seeded

        # Representative landslide-monitored locations across the 8 North Eastern states
        sample_locations = [
            {
                "name": "Aizawl",
                "state": "Mizoram",
                "district": "Aizawl",
                "latitude": 23.7271,
                "longitude": 92.7176,
                "elevation": 1132.0,
                "slope": 38.0,
                "env": {"rainfall_24h": 180.0, "rainfall_7d": 420.0, "soil_moisture": 82.0, "temperature": 24.0, "humidity": 88.0, "condition": "Heavy Rain"},
                "risk": {"score": 88.0, "level": "CRITICAL", "confidence": 0.98},
                "alert": "CRITICAL Landslide Warning for Aizawl: Extreme 24h precipitation (180.0 mm) and high antecedent saturation (82%) on a 38° slope exceed critical shear resistance. Evacuate unstable slope zones."
            },
            {
                "name": "Cherrapunji (Sohra)",
                "state": "Meghalaya",
                "district": "East Khasi Hills",
                "latitude": 25.2702,
                "longitude": 91.7323,
                "elevation": 1430.0,
                "slope": 37.0,
                "env": {"rainfall_24h": 220.0, "rainfall_7d": 560.0, "soil_moisture": 89.0, "temperature": 19.0, "humidity": 94.0, "condition": "Torrential Rain"},
                "risk": {"score": 94.5, "level": "CRITICAL", "confidence": 0.99},
                "alert": "CRITICAL Landslide Alert for Cherrapunji: Severe 220mm/24h cloudburst rainfall triggering slope instability along Mawkdok-Sohra highway corridor."
            },
            {
                "name": "Gangtok",
                "state": "Sikkim",
                "district": "East Sikkim",
                "latitude": 27.3389,
                "longitude": 88.6065,
                "elevation": 1650.0,
                "slope": 42.0,
                "env": {"rainfall_24h": 115.0, "rainfall_7d": 280.0, "soil_moisture": 72.0, "temperature": 16.0, "humidity": 82.0, "condition": "Rain"},
                "risk": {"score": 68.0, "level": "HIGH", "confidence": 0.92},
                "alert": "HIGH Landslide Watch for Gangtok: Steep 42° escarpment with 115mm rainfall. National Highway 10 corridor susceptible to mudslides."
            },
            {
                "name": "Kohima",
                "state": "Nagaland",
                "district": "Kohima",
                "latitude": 25.6751,
                "longitude": 94.1086,
                "elevation": 1444.0,
                "slope": 34.0,
                "env": {"rainfall_24h": 85.0, "rainfall_7d": 210.0, "soil_moisture": 66.0, "temperature": 21.0, "humidity": 79.0, "condition": "Showers"},
                "risk": {"score": 58.0, "level": "HIGH", "confidence": 0.90},
                "alert": "HIGH Landslide Alert for Kohima: Saturated hillside soil along Zubza bypass. Monitoring teams deployed."
            },
            {
                "name": "Shillong",
                "state": "Meghalaya",
                "district": "East Khasi Hills",
                "latitude": 25.5788,
                "longitude": 91.8933,
                "elevation": 1525.0,
                "slope": 26.0,
                "env": {"rainfall_24h": 45.0, "rainfall_7d": 120.0, "soil_moisture": 52.0, "temperature": 20.0, "humidity": 75.0, "condition": "Drizzle"},
                "risk": {"score": 38.0, "level": "MODERATE", "confidence": 0.88},
                "alert": None
            },
            {
                "name": "Itanagar",
                "state": "Arunachal Pradesh",
                "district": "Papum Pare",
                "latitude": 27.0844,
                "longitude": 93.6053,
                "elevation": 750.0,
                "slope": 35.0,
                "env": {"rainfall_24h": 62.0, "rainfall_7d": 170.0, "soil_moisture": 60.0, "temperature": 23.0, "humidity": 80.0, "condition": "Overcast"},
                "risk": {"score": 48.5, "level": "MODERATE", "confidence": 0.89},
                "alert": None
            },
            {
                "name": "Chumukedima",
                "state": "Nagaland",
                "district": "Chumoukedima",
                "latitude": 25.8033,
                "longitude": 93.7717,
                "elevation": 320.0,
                "slope": 29.0,
                "env": {"rainfall_24h": 35.0, "rainfall_7d": 95.0, "soil_moisture": 48.0, "temperature": 26.0, "humidity": 72.0, "condition": "Partly Cloudy"},
                "risk": {"score": 32.0, "level": "MODERATE", "confidence": 0.87},
                "alert": None
            },
            {
                "name": "Imphal (Kangpokpi)",
                "state": "Manipur",
                "district": "Kangpokpi",
                "latitude": 24.8170,
                "longitude": 93.9368,
                "elevation": 786.0,
                "slope": 28.0,
                "env": {"rainfall_24h": 20.0, "rainfall_7d": 65.0, "soil_moisture": 42.0, "temperature": 25.0, "humidity": 68.0, "condition": "Cloudy"},
                "risk": {"score": 22.0, "level": "LOW", "confidence": 0.94},
                "alert": None
            },
            {
                "name": "Jampui Hills",
                "state": "Tripura",
                "district": "North Tripura",
                "latitude": 23.9167,
                "longitude": 92.2667,
                "elevation": 930.0,
                "slope": 25.0,
                "env": {"rainfall_24h": 18.0, "rainfall_7d": 50.0, "soil_moisture": 38.0, "temperature": 27.0, "humidity": 66.0, "condition": "Sunny"},
                "risk": {"score": 19.0, "level": "LOW", "confidence": 0.95},
                "alert": None
            },
            {
                "name": "Guwahati (Kamakhya Hills)",
                "state": "Assam",
                "district": "Kamrup Metropolitan",
                "latitude": 26.1445,
                "longitude": 91.7362,
                "elevation": 210.0,
                "slope": 18.0,
                "env": {"rainfall_24h": 10.0, "rainfall_7d": 35.0, "soil_moisture": 30.0, "temperature": 29.0, "humidity": 64.0, "condition": "Clear Sky"},
                "risk": {"score": 14.0, "level": "LOW", "confidence": 0.96},
                "alert": None
            }
        ]

        now = datetime.utcnow()

        for item in sample_locations:
            loc = Location(
                name=item["name"],
                state=item["state"],
                district=item["district"],
                latitude=item["latitude"],
                longitude=item["longitude"],
                elevation=item["elevation"],
                slope=item["slope"],
                created_at=now - timedelta(days=30),
            )
            db.add(loc)
            db.flush()

            env_info = item["env"]
            env_record = EnvironmentalData(
                location_id=loc.id,
                rainfall_24h=env_info["rainfall_24h"],
                rainfall_7d=env_info["rainfall_7d"],
                soil_moisture=env_info["soil_moisture"],
                slope=item["slope"],
                temperature=env_info["temperature"],
                humidity=env_info.get("humidity", 75.0),
                weather_condition=env_info.get("condition", "Overcast"),
                data_source="simulated-demo",
                recorded_at=now,
            )
            db.add(env_record)

            risk_info = item["risk"]
            risk_record = LandslideRisk(
                location_id=loc.id,
                risk_score=risk_info["score"],
                risk_level=risk_info["level"],
                confidence=risk_info["confidence"],
                model_type="hybrid_ml",
                timestamp=now,
            )
            db.add(risk_record)

            if item["alert"]:
                alert_record = Alert(
                    location_id=loc.id,
                    alert_level=risk_info["level"],
                    message=item["alert"],
                    triggering_factors=f"Rainfall: {env_info['rainfall_24h']}mm/24h, Soil: {env_info['soil_moisture']}%, Slope: {item['slope']}°",
                    status="active",
                    timestamp=now - timedelta(hours=2),
                )
                db.add(alert_record)

        # Baseline Report
        init_report = Report(
            title="Northeast India Landslide Hazard Baseline Assessment",
            location_id=None,
            date_from=(now - timedelta(days=21)).strftime("%Y-%m-%d"),
            date_to=now.strftime("%Y-%m-%d"),
            summary_text="Monsoon monitoring report across Northeast India. Highlighted severe rainfall and soil pore saturation triggers in Mizoram (Aizawl), Meghalaya (Cherrapunji), and Sikkim (Gangtok). Early warning and evacuation protocols active.",
            critical_alerts_count=2,
            high_risk_count=2,
            avg_risk_score=49.8,
            generated_at=now,
        )
        db.add(init_report)

        db.commit()
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()
