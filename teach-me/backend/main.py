from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from api import auth

# Создаем таблицы в базе данных при запуске
Base.metadata.create_all(bind=engine)

# ВОТ ЭТА СТРОКА ОБЯЗАТЕЛЬНА:
app = FastAPI(title="Teach Me API")

# Настройка CORS, чтобы фронтенд мог достучаться до бэкенда
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Подключаем роутеры
app.include_router(auth.router, prefix="/auth", tags=["Auth"])

@app.get("/")
def health_check():
    return {"status": "working", "message": "Backend is live!"}