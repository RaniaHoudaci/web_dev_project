import json
import urllib.error
import urllib.parse
import urllib.request

from fastapi import APIRouter, HTTPException, Query

router = APIRouter(
    prefix="/api/weather",
    tags=["Weather"]
)

# Open-Meteo: free weather service, no API key needed
OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"

DIRECTIONS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]


def degrees_to_compass(degrees):
    """Turn an angle (0-360) into N, NE, E, SE, S, SW, W or NW."""
    if degrees is None:
        return None
    return DIRECTIONS[round(degrees / 45) % 8]


# Current weather for a point on the coast
# Example: /api/weather?lat=36.59&lon=2.44
@router.get("")
def get_weather(
    lat: float = Query(..., ge=-90, le=90, description="Latitude"),
    lon: float = Query(..., ge=-180, le=180, description="Longitude"),
):
    params = urllib.parse.urlencode({
        "latitude": lat,
        "longitude": lon,
        "current": "temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weather_code",
        "wind_speed_unit": "kmh",
        "timezone": "auto",
    })

    try:
        with urllib.request.urlopen(f"{OPEN_METEO_URL}?{params}", timeout=10) as response:
            data = json.load(response)
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
        raise HTTPException(
            status_code=502,
            detail="Weather service is not available right now"
        )

    current = data.get("current")
    if not current:
        raise HTTPException(
            status_code=502,
            detail="Weather service returned no data"
        )

    degrees = current.get("wind_direction_10m")

    return {
        "latitude": lat,
        "longitude": lon,
        "time": current.get("time"),
        "temperature": current.get("temperature_2m"),
        "humidity": current.get("relative_humidity_2m"),
        "windSpeed": current.get("wind_speed_10m"),
        "windDirection": degrees_to_compass(degrees),
        "windDirectionDegrees": degrees,
        "weatherCode": current.get("weather_code"),
    }
