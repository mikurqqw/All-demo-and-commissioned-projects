from fastapi import APIRouter
from mock_data.generators import generate_safety_data

router = APIRouter()

@router.get("/current")
async def get_safety():
    return generate_safety_data()

@router.get("/incidents")
async def get_incidents():
    # Просто возвращаем типы инцидентов для примера
    data = generate_safety_data()
    return data["incident_types"]