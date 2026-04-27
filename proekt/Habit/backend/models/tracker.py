from sqlalchemy import Column, Integer, String, Boolean, Float, ForeignKey
from core.config import Base

class HabitDB(Base):
    __tablename__ = "habits"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    is_done = Column(Boolean, default=False)
    user_id = Column(Integer, ForeignKey("users.id"))

class GoalDB(Base):
    __tablename__ = "goals"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    current = Column(Float, default=0.0)
    target = Column(Float, nullable=False)
    unit = Column(String, default="")
    color = Column(String, default="#4318FF")
    
    # ДОБАВЛЕНЫ ПОЛЯ ДАТЫ
    start_date = Column(String, nullable=True) 
    end_date = Column(String, nullable=True)
    
    user_id = Column(Integer, ForeignKey("users.id"))