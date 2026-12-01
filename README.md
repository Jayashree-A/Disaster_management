# AI-Based Early Warning & Landslide Risk Monitoring System in Northeast India (NER)

**Problem Statement ID:** SIH26001  
**Organization:** Ministry of Development of North Eastern Region (MDoNER)  
**Theme:** Disaster Management / AI / Geospatial Monitoring  
**Target Region:** Northeast India (Assam, Arunachal Pradesh, Meghalaya, Manipur, Mizoram, Nagaland, Tripura, Sikkim)

---

## 1. Executive Summary

This system is an operational command-center web platform designed for monitoring landslide-prone slopes across Northeast India. It integrates physical geotechnical hazard heuristics, calibrated Scikit-Learn machine learning classification, open live meteorological telemetry (via Open-Meteo API), and interactive Leaflet GIS visualization to predict slope failures and trigger automated early warnings.

---

## 2. Technology Stack

### Frontend
- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS (Command Center Dark Navy Theme `#0B1120`, `#0F172A`, `#1E293B`)
- **Interactive Maps:** Leaflet & React Leaflet with OpenStreetMap and CartoDB Dark Matter tiles
- **Analytics & Charts:** Recharts (Area charts, Bar comparisons, Pie distribution)
- **Icons:** Lucide React

### Backend
- **Framework:** FastAPI (Python 3.10+) with Uvicorn
- **ORM & Database:** SQLAlchemy with SQLite for local development (PostgreSQL-compatible schema)
- **Validation:** Pydantic v2
- **Machine Learning:** Scikit-Learn Random Forest prototype classifier calibrated on Geological Survey of India (GSI) rainfall thresholds
- **Weather Telemetry:** Open-Meteo open weather API (precipitation, humidity, temperature, soil moisture) with simulated demo fallback

---

## 3. Core Capabilities & Application Sections

1. **Executive Overview Dashboard (`/`):**
   - High-level KPI cards (Total stations, Critical zones, High-risk zones, Active alerts, Regional average risk, Peak 24h rainfall).
   - Live interactive Northeast India map preview with colored risk markers.
   - 7-day risk and rainfall moving average trends (Recharts).
   - Hazard category distribution breakdown.
   - Top high-hazard stations ranking.
   - Live warning incident feed.

2. **Live Geospatial Risk Map (`/map`):**
   - Dedicated full-screen map covering all 8 Northeast states.
   - Dynamic marker styling:
     - **CRITICAL (75-100):** Red (`#EF4444`) with animated radar pulse
     - **HIGH (50-74):** Orange (`#F97316`)
     - **MODERATE (25-49):** Yellow (`#EAB308`)
     - **LOW (0-24):** Green (`#22C55E`)
   - Interactive popups with coordinates, 24h precipitation, slope, and elevation.
   - Station inspector drawer with detailed telemetry.
   - Map style switcher (Dark Command, Satellite Imagery, OpenStreetMap).

3. **Monitoring Stations Registry (`/locations`):**
   - Directory of monitored stations with state, slope, 24h rainfall, and risk index.
   - Search, state filtering, risk level filtering, and multi-field sorting.
   - Add new station with validation modal.
   - Edit station modal.
   - Delete station confirmation with cascade cleanup.
   - Detailed station drawer with telemetry sensors and evaluation timeline.

4. **AI Landslide Risk Prediction Engine (`/predictions`):**
   - Interactive parameter sandbox with sliders:
     - 24-hour rainfall (0 to 300 mm)
     - 7-day antecedent precipitation (0 to 700 mm)
     - Soil moisture saturation (10% to 98%)
     - Terrain slope angle (5° to 60°)
     - Ambient temperature
   - Engine selector: **Hybrid ML (Random Forest + Geotechnical Rules)** vs **Rule-Based Baseline**.
   - Preset demonstration scenarios (e.g. *Aizawl Cloudburst Extreme*, *Gangtok Steep Hillside*, *Shillong Plateau*, *Guwahati Valley*).
   - Detailed trigger factor contribution breakdown with weights.
   - Automatic early warning alert generation when risk is evaluated as HIGH or CRITICAL.

5. **Alerts & Early Warning Center (`/alerts`):**
   - Live incident management queue with Active, Acknowledged, and Resolved workflow states.
   - Severity badges, trigger factor summary, and detailed modal.
   - One-click *Acknowledge* and *Resolve* actions.

6. **Historical Telemetry & Analytics (`/history`):**
   - Comparative bar charts (Risk score vs 24h rainfall vs soil moisture).
   - 7-day timeline area trends.
   - Full risk prediction audit log.
   - One-click export to CSV dataset.

7. **Disaster Assessment Reports (`/reports`):**
   - Generate official disaster briefs for specific stations or regional summaries.
   - Printable view formatted for government briefing.
   - Export full telemetry registry to CSV.

8. **Operational Settings (`/settings`):**
   - Hazard threshold calibration:
     - `0-24`: LOW
     - `25-49`: MODERATE
     - `50-74`: HIGH
     - `75-100`: CRITICAL
   - Data Ingestion Mode Switcher: **Live Open-Meteo Telemetry** vs **Simulated Demo Mode**.
   - Force live weather sync across all stations.
   - System diagnostics and platform telemetry status.

---

## 4. Backend API Endpoints

### Health & System
- `GET /api/health` — Service health check
- `GET /api/system/status` — Operational status, active monitors, and model version

### Locations
- `GET /api/locations` — List all stations with latest risk scores and rainfall
- `GET /api/locations/{id}` — Detailed station profile with telemetry and alert history
- `POST /api/locations` — Register new monitoring station
- `PUT /api/locations/{id}` — Update station parameters
- `DELETE /api/locations/{id}` — Remove station

### Risk Prediction
- `POST /api/risk/predict` — Predict risk, evaluate triggers, and auto-dispatch alert
- `GET /api/risk` — Retrieve recent risk evaluation logs
- `GET /api/risk/history/{location_id}` — Historical evaluations for a specific station

### Alerts
- `GET /api/alerts` — List all alerts (optional `?status_filter=active|acknowledged|resolved`)
- `GET /api/alerts/active` — List unresolved active warnings
- `GET /api/alerts/{id}` — Alert detail
- `PATCH /api/alerts/{id}/acknowledge` — Acknowledge an active alert
- `PATCH /api/alerts/{id}/resolve` — Mark alert as resolved

### Environmental & Live Weather
- `GET /api/environment/{location_id}` — Latest meteorological readings
- `GET /api/environment/{location_id}/history` — Telemetry timeline
- `POST /api/environment/sync-live` — Live sync via Open-Meteo API

### Analytics & Reports
- `GET /api/analytics/overview` — Dashboard summary metrics
- `GET /api/analytics/risk-distribution` — Risk category breakdown
- `GET /api/analytics/trends` — 7-day risk and precipitation trends
- `GET /api/analytics/location-comparison` — Comparative multi-station data
- `GET /api/reports` — List generated assessment reports
- `POST /api/reports/generate` — Generate structured disaster assessment dossier
- `GET /api/reports/export` — Download CSV dataset

---

## 5. How to Run Locally on Windows

### Prerequisites
- Python 3.10+ (Tested on Python 3.13)
- Node.js 18+ (Tested on Node.js v24)
- npm or pnpm

### Step 1: Start Backend Server
```powershell
# Open a PowerShell terminal
cd c:\Users\LENOVO\OneDrive\Desktop\landslide-system\backend

# Run the FastAPI server with reload
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
- Interactive Swagger Documentation will be accessible at: `http://127.0.0.1:8000/docs`
- ReDoc will be accessible at: `http://127.0.0.1:8000/redoc`

### Step 2: Start Frontend Application
```powershell
# Open a second PowerShell terminal
cd c:\Users\LENOVO\OneDrive\Desktop\landslide-system\frontend

# Start Vite development server
npm run dev
```
- Web Application will be live at: `http://localhost:5173`

---

## 6. Automated Backend Testing

Run the automated test suite covering all APIs, prediction rules, alert lifecycle, and reports:

```powershell
cd c:\Users\LENOVO\OneDrive\Desktop\landslide-system
python backend/tests/test_backend.py
```

**Test Results:**
- `test_01_health_and_status`: Passed
- `test_02_locations_crud`: Passed
- `test_03_prediction_engine_and_alert_trigger`: Passed
- `test_04_alert_lifecycle`: Passed
- `test_05_analytics_endpoints`: Passed
- `test_06_reports_and_export`: Passed
- **Result:** 6 passed in 0.58s (100% OK)

---

## 7. Cloud Deployment (Render / Docker)

The repository is configured for immediate cloud deployment:
- **`render.yaml`:** Automated deployment for Render (FastAPI web service + Vite static site).
- **Database:** Defaults to SQLite; seamlessly switch to PostgreSQL by setting `DATABASE_URL=postgresql://user:pass@host:5432/dbname`.
- **CORS:** Controlled via `CORS_ORIGINS` environment variable.
