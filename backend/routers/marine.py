
import json
import urllib.parse
import urllib.request
import urllib.error

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
import models


router = APIRouter(
    prefix="/api/marine",
    tags=["Marine"]
)

MARINE_API_URL = "https://marine-api.open-meteo.com/v1/marine"
WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast"


def fetch_api(url, params):
    query = urllib.parse.urlencode(params)

    try:
        with urllib.request.urlopen(
            f"{url}?{query}", timeout=15
        ) as response:
            return json.load(response)

    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
        raise HTTPException(
            status_code=502,
            detail="External weather service is unavailable"
        )


def score_from_wind(wind_speed, wave_height):
    score = 100

    if wind_speed > 10:
        score -= (wind_speed - 10) * 3

    if wave_height > 0.5:
        score -= (wave_height - 0.5) * 20

    return max(0, min(100, round(score)))


def get_sea_state(wave_height):
    if wave_height < 1:
        return "Calm"
    elif wave_height < 2:
        return "Moderate"
    return "Rough"


@router.get("/{zone_id}")
def get_marine_conditions(
    zone_id: int,
    db: Session = Depends(get_db)
):
    zone = db.query(models.MarineZone).filter(
        models.MarineZone.id == zone_id
    ).first()

    if not zone:
        raise HTTPException(
            status_code=404,
            detail="Marine zone not found"
        )

    latitude = float(zone.latitude)
    longitude = float(zone.longitude)

    marine_data = fetch_api(
        MARINE_API_URL,
        {
            "latitude": latitude,
            "longitude": longitude,
            "hourly": "wave_height,sea_surface_temperature",
            "forecast_days": 1,
            "timezone": "auto"
        }
    )

    weather_data = fetch_api(
        WEATHER_API_URL,
        {
            "latitude": latitude,
            "longitude": longitude,
            "current": "temperature_2m,wind_speed_10m",
            "wind_speed_unit": "kmh",
            "timezone": "auto"
        }
    )

    hourly = marine_data.get("hourly", {})
    waves = hourly.get("wave_height", [])
    sea_temperatures = hourly.get("sea_surface_temperature", [])

    # Find the first available wave forecast
    wave_height = next(
        (value for value in waves if value is not None),
        None
    )

    sea_temperature = next(
        (value for value in sea_temperatures if value is not None),
        None
    )

    current_weather = weather_data.get("current", {})

    wind_speed = current_weather.get("wind_speed_10m")
    air_temperature = current_weather.get("temperature_2m")

    if wave_height is None or wind_speed is None:
        raise HTTPException(
            status_code=502,
            detail="Marine or wind data is incomplete"
        )

    sea_state = get_sea_state(wave_height)
    fishing_score = score_from_wind(wind_speed, wave_height)

    # Update an existing cache row, if available
    cached = db.query(models.WeatherCache).filter(
        models.WeatherCache.zone_id == zone_id
    ).first()

    if cached and air_temperature is not None:
        cached.temp = round(air_temperature, 1)
        cached.wind_speed = round(wind_speed, 2)
        cached.wave_height = round(wave_height, 2)
        cached.sea_state = sea_state
        cached.fishing_score = fishing_score

        try:
            db.commit()
        except Exception:
            db.rollback()
            raise HTTPException(
                status_code=500,
                detail="Could not update weather cache"
            )

    return {
        "zone_id": zone_id,
        "zone_name": zone.name,
        "latitude": latitude,
        "longitude": longitude,
        "wind_speed": wind_speed,
        "wave_height": wave_height,
        "sea_surface_temperature": sea_temperature,
        "sea_state": sea_state,
        "fishing_score": fishing_score,
        "source": "Open-Meteo"
    }
