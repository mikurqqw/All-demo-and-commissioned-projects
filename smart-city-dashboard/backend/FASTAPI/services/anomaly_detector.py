def get_thresholds():
    return {
        "traffic_score": 80,
        "aqi": 150,
        "danger_level": 5,
        "energy_load": 90
    }

def detect_anomalies(data: dict):
    # Извлекаем данные из вложенных словарей[cite: 7]
    transport_data = data.get("transport", {})
    ecology_data = data.get("ecology", {})
    safety_data = data.get("safety", {})
    utilities_data = data.get("utilities", {})

    # Получаем конкретные значения для отображения[cite: 7, 10]
    scores = {
        "transport": transport_data.get("traffic_score", 0),
        "ecology": ecology_data.get("aqi", 0),
        "safety": safety_data.get("danger_level", 0),
        "utilities": utilities_data.get("energy_load", 0)
    }

    thresholds = get_thresholds()
    
    # Логика: если хоть один показатель выше порога[cite: 7]
    needs_ai = (
        scores["transport"] > thresholds["traffic_score"] or
        scores["ecology"] > thresholds["aqi"] or
        scores["safety"] > thresholds["danger_level"] or
        scores["utilities"] > thresholds["energy_load"]
    )

    return {
        "needs_ai_analysis": needs_ai,
        "scores": scores
    }