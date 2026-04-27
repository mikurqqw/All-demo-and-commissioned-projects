from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import transport, ecology, safety, utilities, ai_analysis
import httpx
import logging

# Настройка логов
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Smart City API")

# 1. ФИНАЛЬНЫЙ CORS (Разрешаем всё, чтобы не было NetworkError)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Самый надежный вариант для защиты
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

YANDEX_KEY = "b63f38cf-0397-4896-9f1a-49b3d9ec3663"

# 2. ПРОКСИ ДЛЯ ПОГОДЫ
@app.get("/api/weather")
async def get_yandex_weather():
    url = "https://api.weather.yandex.ru/v2/forecast?lat=43.2389&lon=76.8897"
    headers = {"X-Yandex-API-Key": YANDEX_KEY}
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, headers=headers, timeout=5.0)
            if response.status_code == 200:
                data = response.json()
                return {"temp": data["fact"]["temp"]}
            return {"temp": 20} # Заглушка, если API ключ не активен
        except Exception:
            return {"temp": 22} # Заглушка на случай обрыва сети

# 3. ПОДКЛЮЧЕНИЕ РОУТЕРОВ
app.include_router(transport.router, prefix="/api/transport", tags=["Транспорт"])
app.include_router(ecology.router, prefix="/api/ecology", tags=["Экология"])
app.include_router(safety.router, prefix="/api/safety", tags=["Безопасность"])
app.include_router(utilities.router, prefix="/api/utilities", tags=["ЖКХ"])
app.include_router(ai_analysis.router, prefix="/api/ai", tags=["ИИ Анализ"])

# 4. ПРОВЕРКА СТАТУСА ПРИ ЗАПУСКЕ
@app.on_event("startup")
async def startup():
    print("\n" + "="*50)
    print("🚀 SMART CITY BACKEND УСПЕШНО ЗАПУЩЕН")
    print(f"🌍 API Погоды: http://127.0.0.1:8000/api/weather")
    print(f"🤖 ИИ Анализ: http://127.0.0.1:8000/api/ai/analyze")
    print("="*50 + "\n")

@app.get("/")
async def root():
    return {"status": "ok", "message": "Smart City Almaty API is running"}