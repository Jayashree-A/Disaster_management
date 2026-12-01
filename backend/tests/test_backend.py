"""
Automated Backend Test Suite for SIH26001 Landslide Monitoring System.
Uses Python's standard unittest framework to thoroughly test all core API endpoints,
business rules, geotechnical prediction logic, alert life-cycle, and analytics.
"""

import sys
import os
import unittest
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app.database import Base, engine, SessionLocal, ensure_schema_migrations
from app.seed import seed_database
from app.routes.risk import predict_landslide_risk, get_risks, get_location_risk_history
from app.routes.locations import get_locations, get_location_detail, create_location, update_location, delete_location
from app.routes.alerts import get_alerts, get_active_alerts, acknowledge_alert, resolve_alert
from app.routes.environment import get_location_environment
from app.routes.analytics import get_analytics_overview, get_risk_distribution, get_trends, get_location_comparison
from app.routes.reports import get_reports, generate_report, export_csv
from app.main import health_check, get_system_status
from app.schemas import RiskPredictionRequest, LocationCreate, LocationUpdate, ReportCreateRequest


class TestLandslideSystem(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        ensure_schema_migrations()
        Base.metadata.create_all(bind=engine)
        seed_database()

    def setUp(self):
        self.db = SessionLocal()

    def tearDown(self):
        self.db.close()

    def test_01_health_and_status(self):
        h = health_check()
        self.assertEqual(h["status"], "ok")
        self.assertIn("SIH26001", h["service"])

        status = get_system_status(self.db)
        self.assertEqual(status["status"], "operational")
        self.assertGreaterEqual(status["active_monitors"], 8)
        self.assertIn("v1.2-hybrid-ner", status["model_version"])

    def test_02_locations_crud(self):
        locs = get_locations(self.db)
        self.assertGreaterEqual(len(locs), 8)
        first_loc = locs[0]
        self.assertIn("name", first_loc)
        self.assertIn("latest_risk_score", first_loc)

        # Detail view
        detail = get_location_detail(first_loc["id"], self.db)
        self.assertEqual(detail["id"], first_loc["id"])
        self.assertIsNotNone(detail["latest_environmental"])
        self.assertIsNotNone(detail["latest_risk"])

        # Create new test station
        new_loc_in = LocationCreate(
            name="Test Pass Station",
            state="Arunachal Pradesh",
            district="Tawang",
            latitude=27.5861,
            longitude=91.8594,
            elevation=3048.0,
            slope=36.0,
        )
        created = create_location(new_loc_in, self.db)
        self.assertEqual(created["name"], "Test Pass Station")
        test_id = created["id"]

        # Update test station
        up_in = LocationUpdate(slope=40.0, elevation=3100.0)
        updated = update_location(test_id, up_in, self.db)
        self.assertEqual(updated["slope"], 40.0)

        # Delete test station
        del_res = delete_location(test_id, self.db)
        self.assertEqual(del_res["status"], "ok")

    def test_03_prediction_engine_and_alert_trigger(self):
        # Extreme monsoon scenario for Aizawl: 180mm rain, 82% moisture, 38 deg slope
        req = RiskPredictionRequest(
            location="Aizawl",
            rainfall_24h=180.0,
            rainfall_7d=420.0,
            soil_moisture=82.0,
            slope=38.0,
            temperature=24.0,
            model_type="hybrid_ml",
        )
        pred = predict_landslide_risk(req, self.db)
        self.assertEqual(pred["location"], "Aizawl")
        self.assertGreaterEqual(pred["risk_score"], 75.0)  # CRITICAL threshold
        self.assertEqual(pred["risk_level"], "CRITICAL")
        self.assertTrue(pred["alert_required"])
        self.assertGreaterEqual(pred["confidence"], 0.8)
        self.assertGreaterEqual(len(pred["contributing_factors"]), 4)

        # Verify active alert was created
        active_alerts = get_active_alerts(self.db)
        self.assertGreaterEqual(len(active_alerts), 1)

    def test_04_alert_lifecycle(self):
        active_alerts = get_active_alerts(self.db)
        self.assertGreaterEqual(len(active_alerts), 1)
        alert_to_ack = active_alerts[0]

        # Acknowledge
        acked = acknowledge_alert(alert_to_ack.id, self.db)
        self.assertEqual(acked.status, "acknowledged")
        self.assertIsNotNone(acked.acknowledged_at)

        # Resolve
        resolved = resolve_alert(alert_to_ack.id, self.db)
        self.assertEqual(resolved.status, "resolved")
        self.assertIsNotNone(resolved.resolved_at)

    def test_05_analytics_endpoints(self):
        overview = get_analytics_overview(self.db)
        self.assertGreaterEqual(overview["total_locations"], 8)
        self.assertGreaterEqual(overview["avg_risk_score"], 0.0)

        distribution = get_risk_distribution(self.db)
        self.assertEqual(len(distribution), 4)
        categories = [d["category"] for d in distribution]
        self.assertIn("CRITICAL", categories)
        self.assertIn("LOW", categories)

        trends = get_trends(self.db)
        self.assertEqual(len(trends), 7)

        comparison = get_location_comparison(self.db)
        self.assertGreaterEqual(len(comparison), 8)

    def test_06_reports_and_export(self):
        reports = get_reports(self.db)
        self.assertGreaterEqual(len(reports), 1)

        # Generate report
        req = ReportCreateRequest(
            title="Pre-Monsoon Landslide Hazard Summary",
            date_from="2026-11-01",
            date_to="2026-11-22",
            notes="Automated test report generation"
        )
        gen = generate_report(req, self.db)
        self.assertEqual(gen.title, "Pre-Monsoon Landslide Hazard Summary")

        # CSV Export
        csv_resp = export_csv(self.db)
        self.assertEqual(csv_resp.media_type, "text/csv")
        self.assertIn(b"Location ID,Location Name", csv_resp.body)


if __name__ == "__main__":
    unittest.main()
