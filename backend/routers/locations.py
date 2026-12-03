from fastapi import APIRouter, HTTPException

router = APIRouter(
    prefix="/api/locations",
    tags=["Locations"]
)


coastal_wilayas = [
    {
        "id": 1,
        "name": "Algiers",
        "name_ar": "الجزائر",
        "latitude": 36.7538,
        "longitude": 3.0588
    },
    {
        "id": 2,
        "name": "Oran",
        "name_ar": "وهران",
        "latitude": 35.6971,
        "longitude": -0.6308
    },
    {
        "id": 3,
        "name": "Bejaia",
        "name_ar": "بجاية",
        "latitude": 36.75,
        "longitude": 5.06
    },
    {
        "id": 4,
        "name": "Tipaza",
        "name_ar": "تيبازة",
        "latitude": 36.5897,
        "longitude": 2.4475
    },
    {
        "id": 5,
        "name": "Jijel",
        "name_ar": "جيجل",
        "latitude": 36.8206,
        "longitude": 5.7667
    },
    {
        "id": 6,
        "name": "Tlemcen",
        "name_ar": "تلمسان",
        "latitude": 34.8783,
        "longitude": -1.3150
    },
    {
        "id": 7,
        "name": "Ain Temouchent",
        "name_ar": "عين تموشنت",
        "latitude": 35.2975,
        "longitude": -1.1404
    },
    {
        "id": 8,
        "name": "Mostaganem",
        "name_ar": "مستغانم",
        "latitude": 35.9311,
        "longitude": 0.0892
    },
    {
        "id": 9,
        "name": "Chlef",
        "name_ar": "الشلف",
        "latitude": 36.1653,
        "longitude": 1.3345
    },
    {
        "id": 10,
        "name": "Boumerdes",
        "name_ar": "بومرداس",
        "latitude": 36.7667,
        "longitude": 3.4772
    },
    {
        "id": 11,
        "name": "Tizi Ouzou",
        "name_ar": "تيزي وزو",
        "latitude": 36.7118,
        "longitude": 4.0459
    },
    {
        "id": 12,
        "name": "Skikda",
        "name_ar": "سكيكدة",
        "latitude": 36.8667,
        "longitude": 6.9000
    },
    {
        "id": 13,
        "name": "Annaba",
        "name_ar": "عنابة",
        "latitude": 36.9000,
        "longitude": 7.7667
    },
    {
        "id": 14,
        "name": "El Tarf",
        "name_ar": "الطارف",
        "latitude": 36.7672,
        "longitude": 8.3138
    }
]


@router.get("/wilayas")
def get_coastal_wilayas():
    return coastal_wilayas


@router.get("/wilayas/search")
def search_wilaya(name: str):
    results = []

    for wilaya in coastal_wilayas:
        if (name.lower() in wilaya["name"].lower()
                or name in wilaya["name_ar"]):
            results.append(wilaya)

    return results



@router.get("/wilayas/{wilaya_id}")
def get_wilaya(wilaya_id: int):
    for wilaya in coastal_wilayas:
        if wilaya["id"] == wilaya_id:
            return wilaya

    raise HTTPException(
        status_code=404,
        detail="Wilaya not found"
    )


fishing_areas = [
    {
        "id": 1,
        "name": "Bejaia Beach",
        "wilaya_id": 3,
        "latitude": 36.75,
        "longitude": 5.06
    },
    {
        "id": 2,
        "name": "Tichy Beach",
        "wilaya_id": 3,
        "latitude": 36.67,
        "longitude": 5.16
    },
    {
        "id": 3,
        "name": "Oran Beach",
        "wilaya_id": 2,
        "latitude": 35.72,
        "longitude": -0.65
    }
]

@router.get("/wilayas/{wilaya_id}/areas")
def get_fishing_areas(wilaya_id: int):

    wilaya_exists = any(
        wilaya["id"] == wilaya_id
        for wilaya in coastal_wilayas
    )

    if not wilaya_exists:
        raise HTTPException(
            status_code=404,
            detail="Wilaya not found"
        )

    result = []

    for area in fishing_areas:
        if area["wilaya_id"] == wilaya_id:
            result.append(area)

    return result

@router.get("/areas/search")
def search_fishing_area(name: str):
    results = []

    for area in fishing_areas:
        if name.lower() in area["name"].lower():
            results.append(area)

    return results

@router.get("/areas")
def get_all_fishing_areas():
    return fishing_areas
