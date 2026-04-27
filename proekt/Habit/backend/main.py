# backend/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core.config import engine, Base
from api import habits, goals, auth # Добавили auth
import models.tracker
import models.user # Добавили импорт модели пользователя

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Habit Tracker API", version="1.0.0")

origins = ["http://localhost:3000"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router) # Подключили роутер
app.include_router(habits.router)
app.include_router(goals.router)

@app.get("/")
def read_root():
    return {"message": "API is running"}