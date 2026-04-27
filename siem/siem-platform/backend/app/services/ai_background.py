import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.db.session import session_factory
from app.models.alert import Alert
from app.api.websocket import manager
import httpx
from app.db.session import session_factory


OLLAMA_URL = "http://localhost:11434/api/generate"
AI_MODEL = "qwen2"
async def auto_analyze_threats():
    """Фоновая задача для автоматического анализа угроз"""
    while True:
        await asyncio.sleep(30) # Анализируем каждые 30 секунд
        
        async with session_factory() as db:
            # Берем последние критические алерты за последние 30 сек
            result = await db.execute(
                select(Alert)
                .where(Alert.severity == "CRITICAL")
                .order_by(Alert.id.desc())
                .limit(5)
            )
            alerts = result.scalars().all()
            
            if not alerts:
                continue

            logs_text = "\n".join([f"- {a.message}" for a in alerts])
            prompt = f"Quickly summarize these security threats in 1 sentence for a dashboard: {logs_text}"

            try:
                async with httpx.AsyncClient() as client:
                    response = await client.post(
                        OLLAMA_URL,
                        json={"model": AI_MODEL, "prompt": prompt, "stream": False},
                        timeout=10.0
                    )
                    if response.status_code == 200:
                        insight = response.json().get("response", "")
                        # ПУШИМ В ВЕБСОКЕТ
                        await manager.broadcast({
                            "type": "AI_INSIGHT",
                            "data": insight
                        })
            except Exception as e:
                print(f"AI Background Error: {e}")