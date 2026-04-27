import time
from fastapi import APIRouter, Depends, HTTPException, status, Request
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from app.db.session import get_db
from app.models.user import User, AuditLog
from app.schemas.user import UserCreate, UserOut, AuditLogOut
from app.core.security import get_password_hash, verify_password, create_access_token
from app.api.websocket import manager

router = APIRouter()

# Хранилище для защиты от брутфорса
failed_attempts = {}

# Схема для входа через JSON
class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/register", response_model=UserOut)
async def register(user_in: UserCreate, request: Request, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == user_in.email))
    if result.scalars().first():
        raise HTTPException(status_code=400, detail="User already exists")
    
    db_user = User(
        email=user_in.email,
        full_name=user_in.full_name,
        hashed_password=get_password_hash(user_in.password),
        role="analyst" 
    )
    db.add(db_user)
    
    audit = AuditLog(
        user_email="Admin", 
        action=f"CREATED_USER: {user_in.email}", 
        status="SUCCESS", 
        ip_address=request.client.host if request.client else "127.0.0.1"
    )
    db.add(audit)
    
    await db.commit()
    await db.refresh(db_user)
    return db_user

@router.post("/login")
async def login(request: Request, login_data: LoginRequest, db: AsyncSession = Depends(get_db)):
    ip = request.client.host if request.client else "127.0.0.1"
    current_time = time.time()
    
    # 1. ЗАЩИТА ОТ БРУТФОРСА
    if ip in failed_attempts:
        attempts, first_attempt_time = failed_attempts[ip]
        if attempts >= 5 and current_time - first_attempt_time < 60:
            await manager.broadcast({
                "type": "NEW_ALERT",
                "data": f"[BRUTE FORCE] Попытка перебора паролей с IP {ip}"
            })
            raise HTTPException(status_code=429, detail="Too many attempts. Locked for 1 minute.")
        elif current_time - first_attempt_time >= 60:
            failed_attempts[ip] = [0, current_time]

    # 2. ПОИСК ЮЗЕРА
    result = await db.execute(select(User).where(User.email == login_data.email))
    user = result.scalars().first()
    
    # 3. ПРОВЕРКА ПАРОЛЯ
    if not user or not verify_password(login_data.password, user.hashed_password):
        # Записываем неудачу
        if ip not in failed_attempts:
            failed_attempts[ip] = [1, current_time]
        else:
            failed_attempts[ip][0] += 1

        audit = AuditLog(user_email=login_data.email, action="LOGIN_ATTEMPT", status="FAILED", ip_address=ip)
        db.add(audit)
        await db.commit()
        
        await manager.broadcast({
            "type": "NEW_ALERT",
            "data": f"[AUTH FAILURE] Неудачный вход: {login_data.email} [IP: {ip}]"
        })
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    
    # 4. УСПЕШНЫЙ ВХОД
    if ip in failed_attempts:
        del failed_attempts[ip]

    audit = AuditLog(user_email=user.email, action="LOGIN_ATTEMPT", status="SUCCESS", ip_address=ip)
    db.add(audit)
    await db.commit()
    
    return {
        "access_token": create_access_token(user.id),
        "token_type": "bearer",
    }

@router.get("/users", response_model=List[UserOut])
async def get_users(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).order_by(User.id))
    return result.scalars().all()

@router.get("/audit", response_model=List[AuditLogOut])
async def get_audit_logs(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AuditLog).order_by(AuditLog.timestamp.desc()).limit(50))
    return result.scalars().all()