from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from core.config import get_db
from core.deps import get_current_user
from models.tracker import GoalDB
from models.user import UserDB
from schemas.pydantic_models import GoalCreate, GoalResponse, GoalUpdate

router = APIRouter(prefix="/goals", tags=["Goals"])

@router.get("/", response_model=List[GoalResponse])
def get_goals(db: Session = Depends(get_db), current_user: UserDB = Depends(get_current_user)):
    return db.query(GoalDB).filter(GoalDB.user_id == current_user.id).all()

@router.post("/", response_model=GoalResponse)
def create_goal(goal: GoalCreate, db: Session = Depends(get_db), current_user: UserDB = Depends(get_current_user)):
    db_goal = GoalDB(**goal.model_dump(), user_id=current_user.id)
    db.add(db_goal)
    db.commit()
    db.refresh(db_goal)
    return db_goal

@router.patch("/{goal_id}", response_model=GoalResponse)
def update_goal_progress(goal_id: int, goal_update: GoalUpdate, db: Session = Depends(get_db), current_user: UserDB = Depends(get_current_user)):
    db_goal = db.query(GoalDB).filter(GoalDB.id == goal_id, GoalDB.user_id == current_user.id).first()
    if not db_goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    db_goal.current = goal_update.current
    db.commit()
    db.refresh(db_goal)
    return db_goal

# ДОБАВЛЕНО: Удаление цели
@router.delete("/{goal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_goal(goal_id: int, db: Session = Depends(get_db), current_user: UserDB = Depends(get_current_user)):
    db_goal = db.query(GoalDB).filter(GoalDB.id == goal_id, GoalDB.user_id == current_user.id).first()
    if not db_goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    db.delete(db_goal)
    db.commit()
    return None