"""Person 4 – Fish Information API."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
import models

router = APIRouter(prefix="/api", tags=["fish"])


def fish_to_dict(f: models.FishSpecies) -> dict:
    return {
        "id": f.id,
        "name": f.name_en,
        "name_en": f.name_en,
        "name_ar": f.name_ar,
        "name_fr": f.name_fr,
        "description": f.description,
        "season": f.best_season,
        "is_protected": bool(f.is_protected),
        "image_url": f.image_url,
    }


@router.get("/fish")
def list_fish(db: Session = Depends(get_db)):
    return [fish_to_dict(f) for f in db.query(models.FishSpecies).all()]


@router.get("/fish/{fish_id}")
def get_fish(fish_id: int, db: Session = Depends(get_db)):
    f = db.query(models.FishSpecies).filter(models.FishSpecies.id == fish_id).first()
    if not f:
        raise HTTPException(status_code=404, detail="Fish not found")
    return fish_to_dict(f)


@router.get("/zones/{zone_id}/fish")
def fish_of_zone(zone_id: int, db: Session = Depends(get_db)):
    rows = (
        db.query(models.FishSpecies, models.ZoneFish)
        .join(models.ZoneFish, models.FishSpecies.id == models.ZoneFish.fish_id)
        .filter(models.ZoneFish.zone_id == zone_id)
        .all()
    )
    result = []
    for fish, zf in rows:
        d = fish_to_dict(fish)
        d["best_time"] = zf.best_time_of_day
        result.append({
            "fish": d,
            "abundance": zf.abundance_level,
            "season": fish.best_season,
        })
    return result