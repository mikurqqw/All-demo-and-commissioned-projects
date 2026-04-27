import random
from datetime import datetime, timedelta

# Функция для ИИ-анализа (то, что мы правили раньше)
def generate_city_summary():
    return {
        "transport": {
            "traffic_score": random.randint(10, 95),
            "active_jams": random.randint(1, 50)
        },
        "ecology": {
            "aqi": random.randint(20, 200),
            "status": "Good"
        },
        "safety": {
            "danger_level": random.randint(0, 10),
            "incidents": random.randint(0, 5)
        },
        "utilities": {
            "energy_load": random.randint(30, 98),
            "water_usage": random.randint(40, 90)
        },
        "timestamp": datetime.now().isoformat()
    }

# ФУНКЦИИ ДЛЯ РОУТЕРА TRANSPORT (которые вызвали ошибку)
def generate_transport_data():
    return {
        "traffic_score": random.randint(10, 90),
        "active_jams": random.randint(0, 40),
        "avg_speed_kmh": random.randint(20, 60),
        "vehicles_count": random.randint(5000, 20000),
        "timestamp": datetime.now().isoformat()
    }

def generate_timeseries(days=7):
    data = []
    for i in range(days):
        date = (datetime.now() - timedelta(days=i)).strftime("%Y-%m-%d")
        data.append({"date": date, "value": random.randint(10, 100)})
    return data

# ФУНКЦИИ ДЛЯ ДРУГИХ РОУТЕРОВ (на всякий случай, если они их просят)
def generate_ecology_data():
    return {"aqi": random.randint(20, 150), "co2": random.randint(300, 500)}

def generate_safety_data():
    return {"danger_level": random.randint(0, 5), "active_patrols": random.randint(5, 20)}

def generate_utilities_data():
    return {"energy_load": random.randint(40, 95), "water_pressure": round(random.uniform(3.0, 5.0), 1)}