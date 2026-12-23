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


# ---------- Weather by place name (uses the locations in the database) ----------
from fastapi import Depends
from sqlalchemy.orm import Session
from database import get_db
import models


# Example: /api/weather/by-name?name=Tipaza
@router.get("/by-name")
def get_weather_by_name(
    name: str = Query(..., min_length=1, description="Beach, marine zone or wilaya name"),
    db: Session = Depends(get_db),
):
    name = name.strip()

    # 1. Look for a marine zone (beach) with this name
    zone = db.query(models.MarineZone).filter(
        models.MarineZone.name.ilike(f"%{name}%")
    ).first()

    # 2. If there is none, look for a wilaya and take its first marine zone
    if not zone:
        wilaya = db.query(models.Wilaya).filter(
            (models.Wilaya.name_en.ilike(f"%{name}%")) |
            (models.Wilaya.name_ar.ilike(f"%{name}%")) |
            (models.Wilaya.name_fr.ilike(f"%{name}%"))
        ).first()
        if wilaya:
            zone = db.query(models.MarineZone).filter(
                models.MarineZone.wilaya_id == wilaya.id
            ).first()

    if not zone:
        raise HTTPException(
            status_code=404,
            detail="Place not found. Try a coastal wilaya or beach name."
        )

    weather = get_weather(float(zone.latitude), float(zone.longitude))
    weather["place"] = zone.name
    return weather


# ---------- Weather by zone id (reads and updates the weather_cache table) ----------
# Example: /api/weather/zone/1
@router.get("/zone/{zone_id}")
def get_weather_by_zone(zone_id: int, db: Session = Depends(get_db)):
    zone = db.query(models.MarineZone).filter(
        models.MarineZone.id == zone_id
    ).first()

    if not zone:
        raise HTTPException(status_code=404, detail="Zone not found")

    cached = db.query(models.WeatherCache).filter(
        models.WeatherCache.zone_id == zone_id
    ).first()

    try:
        weather = get_weather(float(zone.latitude), float(zone.longitude))
    except HTTPException:
        # The weather service is down: use the saved values if we have them
        if cached:
            return {
                "place": zone.name,
                "zone_id": zone_id,
                "temperature": float(cached.temp),
                "windSpeed": float(cached.wind_speed),
                "source": "cache",
                "updatedAt": str(cached.updated_at),
            }
        raise

    # Save only temperature and wind speed, on the existing row of this zone
    if cached and weather["temperature"] is not None and weather["windSpeed"] is not None:
        cached.temp = round(weather["temperature"], 1)
        cached.wind_speed = round(weather["windSpeed"], 2)
        db.commit()

    weather["place"] = zone.name
    weather["zone_id"] = zone_id
    weather["source"] = "live"
    return weather
