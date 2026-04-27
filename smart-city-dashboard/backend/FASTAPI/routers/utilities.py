from fastapi import APIRouter
from mock_data.generators import generate_utilities_data

router = APIRouter()

@router.get("/current")
async def get_utilities():
    return generate_utilities_data()

@router.get("/power")
async def get_power():
    return generate_utilities_data()["power"]