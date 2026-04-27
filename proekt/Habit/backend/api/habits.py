from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from core.config import get_db
from core.deps import get_current_user
from models.tracker import HabitDB
from models.user import UserDB
from schemas.pydantic_models import HabitCreate, HabitResponse, HabitUpdate

router = APIRouter(prefix="/habits", tags=["Habits"])

@router.get("/", response_model=List[HabitResponse])
def get_habits(db: Session = Depends(get_db), current_user: UserDB = Depends(get_current_user)):
    return db.query(HabitDB).filter(HabitDB.user_id == current_user.id).all()

@router.post("/", response_model=HabitResponse)
def create_habit(habit: HabitCreate, db: Session = Depends(get_db), current_user: UserDB = Depends(get_current_user)):
    db_habit = HabitDB(title=habit.title, is_done=habit.is_done, user_id=current_user.id)
    db.add(db_habit)
    db.commit()
    db.refresh(db_habit)
    return db_habit

@router.patch("/{habit_id}", response_model=HabitResponse)
def toggle_habit(habit_id: int, habit_update: HabitUpdate, db: Session = Depends(get_db), current_user: UserDB = Depends(get_current_user)):
    db_habit = db.query(HabitDB).filter(HabitDB.id == habit_id, HabitDB.user_id == current_user.id).first()
    if not db_habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    
    db_habit.is_done = habit_update.is_done
    db.commit()
    db.refresh(db_habit)
    return db_habit

# ДОБАВЛЕНО: Удаление привычки
@router.delete("/{habit_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_habit(habit_id: int, db: Session = Depends(get_db), current_user: UserDB = Depends(get_current_user)):
    db_habit = db.query(HabitDB).filter(HabitDB.id == habit_id, HabitDB.user_id == current_user.id).first()
    if not db_habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    
    db.delete(db_habit)
    db.commit()
    return None