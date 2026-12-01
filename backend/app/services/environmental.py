"""
Environmental Data Service.
Integrates live weather and soil moisture data via Open-Meteo API
(open-access, no API key required) with resilient caching and simulated fallback.
"""

from datetime import datetime
from typing import Dict, Any, Optional
import httpx


class EnvironmentalService:
    def __init__(self):
        self.api_url = "https://api.open-meteo.com/v1/forecast"
        self.client_timeout = 5.0  # seconds

    def fetch_live_weather(self, latitude: float, longitude: float) -> Dict[str, Any]:
        """
        Fetches live meteorological readings from Open-Meteo API for given GPS coordinates.
        Falls back to safe default/simulated parameters if offline, timed out, or rate-limited.
        """
        params = {
            "latitude": latitude,
            "longitude": longitude,
            "current": "temperature_2m,relative_humidity_2m,precipitation,rain,weather_code",
            "hourly": "precipitation,soil_moisture_0_to_1cm",
            "past_days": 7,
            "forecast_days": 1,
            "timezone": "auto",
        }

        try:
            with httpx.Client(timeout=self.client_timeout) as client:
                response = client.get(self.api_url, params=params)
                if response.status_code == 200:
                    data = response.json()
                    current = data.get("current", {})
                    hourly = data.get("hourly", {})

                    # Extract current conditions
                    temperature = current.get("temperature_2m", 22.0)
                    humidity = current.get("relative_humidity_2m", 78.0)
                    weather_code = current.get("weather_code", 0)

                    # Calculate 24h and 7d rainfall from hourly history
                    precip_history = hourly.get("precipitation", [])
                    rainfall_24h = sum(precip_history[-24:]) if len(precip_history) >= 24 else 12.0
                    rainfall_7d = sum(precip_history) if precip_history else 65.0

                    # Extract soil moisture
                    soil_moisture_history = hourly.get("soil_moisture_0_to_1cm", [])
                    # Open-Meteo soil moisture is in m3/m3 (0 to 0.5 approx), convert to % saturation
                    if soil_moisture_history:
                        latest_sm = soil_moisture_history[-1] or 0.25
                        soil_moisture_pct = min(max((latest_sm / 0.45) * 100.0, 15.0), 98.0)
                    else:
                        soil_moisture_pct = 55.0

                    weather_desc = self._decode_weather_code(weather_code)

                    return {
                        "rainfall_24h": round(float(rainfall_24h), 1),
                        "rainfall_7d": round(float(rainfall_7d), 1),
                        "soil_moisture": round(float(soil_moisture_pct), 1),
                        "temperature": round(float(temperature), 1),
                        "humidity": round(float(humidity), 1),
                        "weather_condition": weather_desc,
                        "data_source": "open-meteo",
                        "recorded_at": datetime.utcnow(),
                    }
        except Exception:
            # Resilient fallback to simulated demo reading
            pass

        return {
            "rainfall_24h": 45.0,
            "rainfall_7d": 120.0,
            "soil_moisture": 58.0,
            "temperature": 23.0,
            "humidity": 76.0,
            "weather_condition": "Partly Cloudy",
            "data_source": "simulated-demo",
            "recorded_at": datetime.utcnow(),
        }

    def _decode_weather_code(self, code: int) -> str:
        """Decodes WMO Weather interpretation codes."""
        if code == 0:
            return "Clear Sky"
        elif code in (1, 2, 3):
            return "Partly Cloudy"
        elif code in (45, 48):
            return "Foggy"
        elif code in (51, 53, 55):
            return "Drizzle"
        elif code in (61, 63, 65):
            return "Rain"
        elif code in (80, 81, 82):
            return "Rain Showers"
        elif code in (95, 96, 99):
            return "Thunderstorm"
        return "Overcast"


environmental_service = EnvironmentalService()
