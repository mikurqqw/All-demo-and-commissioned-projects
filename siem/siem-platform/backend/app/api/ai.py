from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
import httpx
from app.db.session import get_db
from app.models.alert import Alert

router = APIRouter()

OLLAMA_URL = "http://localhost:11434/api/generate"
AI_MODEL = "qwen2"
@router.get("/insight")
async def get_ai_insight(db: AsyncSession = Depends(get_db)):
    """Берет последние логи и просит ИИ сделать выжимку"""
    
    # Берем последние 10 логов
    result = await db.execute(select(Alert).order_by(Alert.id.desc()).limit(10))
    recent_alerts = result.scalars().all()
    
    if not recent_alerts:
        return {"insight": "Система в норме. Логи чисты, инцидентов не зафиксировано."}
        
    logs_text = "\n".join([f"[{a.severity}] {a.message}" for a in recent_alerts])
    
    # СТРОГИЙ ПРОМПТ НА РУССКОМ
    prompt = f"""
    Ты — строгий и профессиональный ИИ-аналитик кибербезопасности (SOC AI).
    Проанализируй последние логи системы. Твоя задача:
    1. Ответить СТРОГО на РУССКОМ языке.
    2. Написать очень кратко (максимум 3 предложения).
    3. Указать четко: где проблемы (какие атаки были), где всё ок, и есть ли сейчас баны.
    4. Не придумывай того, чего нет в логах.

    ЛОГИ:
    {logs_text}
    """
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                OLLAMA_URL,
                json={
                    "model": AI_MODEL,
                    "prompt": prompt,
                    "stream": False
                },
                timeout=40.0
            )
            
        if response.status_code == 200:
            ai_text = response.json().get("response", "Ответ не сгенерирован.")
            return {"insight": ai_text}
        else:
            return {"insight": f"Ошибка: AI Engine вернул статус {response.status_code}"}
            
    except Exception as e:
        print(f"Ollama connection error: {e}")
        return {
            "insight": "AI Engine недоступен. Убедитесь, что Ollama запущена локально (ollama serve)."
        }