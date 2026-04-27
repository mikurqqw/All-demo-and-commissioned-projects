import httpx
import json

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "qwen2.5:1.5b" 

# МАКСИМАЛЬНО ЖЕСТКИЙ ПРОМПТ
SYSTEM_INSTRUCTION = """
Ты — старший аналитик Ситуационного центра Алматы. Твоя речь строгая, профессиональная и лаконичная.
ПРАВИЛА ОТВЕТА:
1. Только официальные районы: Алмалинский, Бостандыкский, Ауэзовский, Медеуский, Турксибский, Жетысуский, Алатауский, Наурызбайский.
2. ТЕРМИНЫ: Используй 'пробка', 'затор', 'ДТП'. Запрещено слово 'пробоина'.
3. ФАКТЫ: Не выдумывай улицы. Если улицы нет в данных — говори только о районе.
4. РОЛИ: 
   - Если пишет 'Акимат' — выдавай четкий план (отправить дорожные службы, патруль, уведомление ЧС).
   - Если пишет 'Пользователь' — дай оптимальный маршрут объезда и прогноз по времени.
5. ЗАПРЕТ: Не пиши 'Привет', 'Я готов помочь', 'Как аналитик...'. Сразу отвечай по сути.
"""

async def health_check():
    try:
        async with httpx.AsyncClient() as client:
            res = await client.get("http://localhost:11434/api/tags")
            return {"status": "connected" if res.status_code == 200 else "error"}
    except: return {"status": "offline"}

async def chat_with_city_data(data: dict, user_message: str):
    incidents = data.get("incidents", [])
    traffic = data.get("traffic", {})
    
    # Формируем контекст для ИИ
    city_context = f"ДАННЫЕ: Пробки в баллах: {traffic}. Активные инциденты: {incidents}."
    
    full_prompt = (
        f"<system>{SYSTEM_INSTRUCTION}</system>\n"
        f"<context>{city_context}</context>\n"
        f"<user>{user_message}</user>\n"
        f"ОТВЕТ АНАЛИТИКА:"
    )
    
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(OLLAMA_URL, json={
                "model": MODEL_NAME,
                "prompt": full_prompt,
                "stream": False,
                "options": {
                    "temperature": 0.1,  # Делает ИИ точным и серьезным
                    "top_p": 0.1,
                    "num_predict": 200,   # Ограничение длины, чтобы не было лишней воды
                    "stop": ["<user>", "<system>", "Ответ:"]
                }
            })
            return response.json().get("response", "Ошибка генерации.").strip()
    except Exception as e:
        return f"Ошибка Ollama: {str(e)}"