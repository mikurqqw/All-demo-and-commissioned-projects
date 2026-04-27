# backend/models/user.py
from sqlalchemy import Column, Integer, String
from core.config import Base

class UserDB(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=True) # Для регистрации
    phone = Column(String, unique=True, index=True, nullable=False) # Основной логин
    hashed_password = Column(String, nullable=False)