from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
import models
import routes

# 1. Автоматическое создание таблиц при запуске
# Это создаст таблицы 'users', 'tables' и 'menu', если их еще нет
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Dante Restaurant API")

# 2. Настройка CORS (Разрешаем фронтенду общаться с бэкендом)
# Мы добавляем и localhost, и 127.0.0.1, чтобы исключить любые блокировки
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Подключаем маршруты из файла routes.py
app.include_router(routes.router)

@app.get("/")
def root():
    return {
        "status": "online",
        "message": "Dante API is working",
        "docs": "/docs"
    }

# Если ты хочешь запустить файл напрямую через python app.py (опционально)
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)