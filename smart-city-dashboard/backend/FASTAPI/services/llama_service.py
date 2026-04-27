import httpx
import json

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "qwen2.5:1.5b"

# Словарь для перевода ID районов в красивые названия
DISTRICT_MAP = {
    "Almaly": "Алмалинский район",
    "Bostandyq": "Бостандыкский район",
    "Auezov": "Ауэзовский район",
    "Medeu": "Медеуский район",
    "Turksib": "Турксибский район",
    "Zhetysu": "Жетысуский район",
    "Alatau": "Алатауский район",
    "Nauryzbai": "Наурызбайский район"
}

SYSTEM_INSTRUCTION = """
Ты — старший аналитик Ситуационного центра Алматы. 
Твоя задача — давать краткие и строгие инструкции.
ПРАВИЛА:
1. Используй только названия из списка: Алмалинский, Бостандыкский, Ауэзовский, Медеуский, Турксибский, Жетысуский, Алатауский, Наурызбайский.
2. ЗАПРЕЩЕНО склонять названия улиц, если это портит смысл (пиши 'улица Гоголя', а не 'Гоголю').
3. Не используй вежливые слова (Привет, Пожалуйста). Сразу к делу.
4. Если пишет Акимат — дай приказ. Если Пользователь — дай маршрут.
"""

async def chat_with_city_data(data: dict, user_message: str):
    incidents = data.get("incidents", [])
    traffic = data.get("traffic", {})
    
    # ПЕРЕВОДИМ ДАННЫЕ ПЕРЕД ОТПРАВКОЙ В ИИ
    translated_incidents = []
    for inc in incidents:
        dist_raw = inc.get("district", "Unknown")
        # Заменяем английский ID на русский из словаря
        dist_ru = DISTRICT_MAP.get(dist_raw, dist_raw)
        translated_incidents.append({
            "район": dist_ru,
            "улица": inc.get("street"),
            "событие": inc.get("description")
        })

    city_context = f"ДАННЫЕ: Пробки: {traffic}. Активные события: {translated_incidents}."
    
    full_prompt = (
        f"ИНСТРУКЦИЯ: {SYSTEM_INSTRUCTION}\n"
        f"КОНТЕКСТ: {city_context}\n"
        f"ВОПРОС: {user_message}\n"
        f"ОТВЕТ АНАЛИТИКА:"
    )
    
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(OLLAMA_URL, json={
                "model": MODEL_NAME,
                "prompt": full_prompt,
                "stream": False,
                "options": {
                    "temperature": 0.1, # Максимальная строгость
                    "top_p": 0.1,
                    "stop": ["<user>", "Ответ:"]
                }
            })
            return response.json().get("response", "Ошибка.").strip()
    except Exception as e:
        return f"Ошибка: {str(e)}"