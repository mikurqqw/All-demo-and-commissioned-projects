from fastapi import APIRouter
from mock_data.generators import generate_transport_data, generate_timeseries

router = APIRouter()

@router.get("/current")
async def get_transport():
    return generate_transport_data()

@router.get("/history")
async def get_history(hours: int = 24):
    return generate_timeseries(hours)

@router.get("/hotspots")
async def get_hotspots():
    from mock_data.generators import _generate_hotspots
    return _generate_hotspots()