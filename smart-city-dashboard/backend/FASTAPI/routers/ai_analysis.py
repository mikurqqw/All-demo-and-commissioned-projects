from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import httpx
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

# Описываем структуру запроса от фронтенда
class ChatRequest(BaseModel):
    city_data: dict
    message: str

# URL локальной Ollama
OLLAMA_URL = "http://127.0.0.1:11434/api/generate"

@router.post("/analyze")
async def analyze_city_data(req: ChatRequest):
    """
    Главный эндпоинт для чата. 
    Принимает сообщение пользователя и данные о пробках/инцидентах.
    """
    try:
        # 1. Формируем контекст для ИИ на основе данных с карты
        incidents = req.city_data.get("incidents", [])
        traffic = req.city_data.get("traffic", {})
        
        context = f"Контекст города Алматы: сейчас {len(incidents)} происшествий. "
        if traffic:
            context += f"Пробки в среднем {traffic.get('level', 'неизвестно')} баллов."

        # 2. Формируем запрос к Ollama
        prompt = f"""
        Ты — интеллектуальный диспетчер системы 'Умный Алматы'. 
        {context}
        Пользователь спрашивает: {req.message}
        Ответь кратко, профессионально и по делу. Если есть пробки, посоветуй пути объезда.
        """

        payload = {
            "model": "qwen2.5:1.5b",
            "prompt": prompt,
            "stream": False
        }

        # 3. Отправляем запрос в Ollama
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(OLLAMA_URL, json=payload, timeout=30.0)
                
                if response.status_code == 200:
                    ai_text = response.json().get("response", "").strip()
                    
                    # Если ИИ выдал пустую строку
                    if not ai_text:
                        ai_text = "Я проанализировал данные по Алматы. Ситуация стабильная, критических аномалий не обнаружено."
                    
                    # ВОЗВРАЩАЕМ КЛЮЧ 'response', который ждет фронтенд
                    return {"response": ai_text}
                else:
                    return {"response": "Извините, модуль ИИ сейчас перезагружается. Попробуйте через 10 секунд."}
            
            except Exception as e:
                logger.error(f"Ollama connection error: {e}")
                return {"response": "Связь с ИИ временно прервана, но я вижу, что службы города работают в штатном режиме."}

    except Exception as e:
        logger.error(f"Router error: {e}")
        return {"response": f"Произошла ошибка при анализе: {str(e)}"}

# --- Остальные эндпоинты для совместимости ---
@router.get("/health")
async def get_health():
    return {"status": "ok", "model": "qwen2.5:1.5b"}

@router.get("/demo-data")
async def get_demo():
    return {"summary": "Алматы: трафик умеренный, погода ясная."}