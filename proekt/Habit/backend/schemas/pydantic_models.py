from pydantic import BaseModel
from typing import Optional

class HabitBase(BaseModel):
    title: str
    is_done: bool = False

class HabitCreate(HabitBase):
    pass

class HabitUpdate(BaseModel):
    is_done: bool

class HabitResponse(HabitBase):
    id: int
    class Config:
        from_attributes = True

class GoalBase(BaseModel):
    title: str
    current: float = 0.0
    target: float
    unit: str = ""
    color: str = "#4318FF"
    start_date: Optional[str] = None # ДОБАВЛЕНО
    end_date: Optional[str] = None   # ДОБАВЛЕНО

class GoalCreate(GoalBase):
    pass

class GoalUpdate(BaseModel):
    current: float

class GoalResponse(GoalBase):
    id: int
    class Config:
        from_attributes = True

class UserCreate(BaseModel):
    phone: str
    password: str
    username: Optional[str] = None

class UserResponse(BaseModel):
    id: int
    phone: str
    username: Optional[str] = None
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class UserUpdate(BaseModel):
    username: Optional[str] = None
    phone: str