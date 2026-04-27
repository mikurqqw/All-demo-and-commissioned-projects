from fastapi import APIRouter
from mock_data.generators import generate_ecology_data, generate_timeseries

router = APIRouter()

@router.get("/current")
async def get_ecology():
    return generate_ecology_data()

@router.get("/zones")
async def get_zones():
    from mock_data.generators import _generate_ecology_zones
    return _generate_ecology_zones()

@router.get("/history")
async def get_history(hours: int = 24):
    return generate_timeseries(hours)