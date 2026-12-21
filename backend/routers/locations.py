from fastapi import  APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from database import get_db
import models


router = APIRouter(
    prefix="/api/locations",
    tags=["Locations"]
)

# 1. Get all coastal wilayas from database
@router.get("/wilayas")
def get_coastal_wilayas(db: Session = Depends(get_db)):

    wilayas = db.query(models.Wilaya).all()

    return [
        {
            "id": wilaya.id,
            "code": wilaya.code,
            "name": wilaya.name_en,
            "name_en": wilaya.name_en,
            "name_ar": wilaya.name_ar,
            "name_fr": wilaya.name_fr
        }
        for wilaya in wilayas
    ]



# 2. Search for a wilaya by English, Arabic or French name
@router.get("/wilayas/search")
def search_wilaya(
    name: str = Query(..., min_length=1),
    db: Session = Depends(get_db)
):
    name = name.strip()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Please enter a wilaya name"
        )

    results = db.query(models.Wilaya).filter(
        (models.Wilaya.name_en.ilike(f"%{name}%")) |
        (models.Wilaya.name_ar.ilike(f"%{name}%")) |
        (models.Wilaya.name_fr.ilike(f"%{name}%"))
    ).all()

    return [
        {
            "id": wilaya.id,
            "name": wilaya.name_en,
            "name_en": wilaya.name_en,
            "name_ar": wilaya.name_ar,
            "name_fr": wilaya.name_fr
        }
        for wilaya in results
    ]



# 3. Get one wilaya by ID
@router.get("/wilayas/{wilaya_id}")
def get_wilaya(
    wilaya_id: int,
    db: Session = Depends(get_db)
):
    wilaya = db.query(models.Wilaya).filter(
        models.Wilaya.id == wilaya_id
    ).first()

    if not wilaya:
        raise HTTPException(
            status_code=404,
            detail="Wilaya not found"
        )

    return {
        "id": wilaya.id,
        "code": wilaya.code,
        "name": wilaya.name_en,
        "name_en": wilaya.name_en,
        "name_ar": wilaya.name_ar,
        "name_fr": wilaya.name_fr
    }



# 4. Get marine zones belonging to one wilaya
@router.get("/wilayas/{wilaya_id}/fishing-areas")
def get_fishing_areas(
    wilaya_id: int,
    db: Session = Depends(get_db)
):
    # Check if wilaya exists
    wilaya = db.query(models.Wilaya).filter(
        models.Wilaya.id == wilaya_id
    ).first()

    if not wilaya:
        raise HTTPException(
            status_code=404,
            detail="Wilaya not found"
        )

    # Get marine zones of this wilaya
    areas = db.query(models.MarineZone).filter(
        models.MarineZone.wilaya_id == wilaya_id
    ).all()

    return [
        {
            "id": area.id,
            "name": area.name,
            "zone_type": area.zone_type,
            "latitude": float(area.latitude),
            "longitude": float(area.longitude),
            "wilaya_id": area.wilaya_id
        }
        for area in areas
    ]


# 5. Get all marine zones
@router.get("/fishing-areas")
def get_all_fishing_areas(db: Session = Depends(get_db)):

    areas = db.query(models.MarineZone).all()

    return [
        {
            "id": area.id,
            "name": area.name,
            "zone_type": area.zone_type,
            "latitude": float(area.latitude),
            "longitude": float(area.longitude),
            "wilaya_id": area.wilaya_id
        }
        for area in areas
    ]
