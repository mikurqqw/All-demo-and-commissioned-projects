from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from core.config import get_db
from models.user import UserDB
# ДОБАВИЛИ UserUpdate в импорт
from schemas.pydantic_models import UserCreate, UserResponse, Token, UserUpdate 
from core.security import get_password_hash, verify_password, create_access_token
from core.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Auth"])

@router.post("/register", response_model=UserResponse)
def register(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(UserDB).filter(UserDB.phone == user.phone).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Phone number already registered")
    
    hashed_password = get_password_hash(user.password)
    new_user = UserDB(phone=user.phone, username=user.username, hashed_password=hashed_password)
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@router.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(UserDB).filter(UserDB.phone == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect phone number or password", headers={"WWW-Authenticate": "Bearer"})
    
    access_token = create_access_token(data={"sub": str(user.id)})
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=UserResponse)
def get_me(current_user: UserDB = Depends(get_current_user)):
    return current_user

# ДОБАВЛЕНО: Обновление профиля
@router.put("/me", response_model=UserResponse)
def update_profile(user_data: UserUpdate, db: Session = Depends(get_db), current_user: UserDB = Depends(get_current_user)):
    # Проверяем, не занят ли новый номер другим пользователем
    if user_data.phone != current_user.phone:
        existing_user = db.query(UserDB).filter(UserDB.phone == user_data.phone).first()
        if existing_user:
            raise HTTPException(status_code=400, detail="Phone number already in use")
    
    current_user.username = user_data.username
    current_user.phone = user_data.phone
    db.commit()
    db.refresh(current_user)
    return current_user