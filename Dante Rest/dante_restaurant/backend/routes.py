from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import SessionLocal
import models

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- МЕНЮ ---
@router.get("/menu")
def get_menu(db: Session = Depends(get_db)):
    return db.query(models.MenuItem).all()

@router.post("/menu")
def add_menu_item(name: str, category: str, price: float, db: Session = Depends(get_db)):
    new_item = models.MenuItem(name=name, category=category, price_kzt=price)
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return {"message": "Dish added", "item": new_item}

# --- СТОЛИКИ ---
@router.get("/tables")
def get_tables(db: Session = Depends(get_db)):
    return db.query(models.Table).all()

@router.post("/tables")
def add_table(number: int, price: float, db: Session = Depends(get_db)):
    new_table = models.Table(number=number, price_kzt=price, is_occupied=False)
    db.add(new_table)
    db.commit()
    db.refresh(new_table)
    return {"message": "Table added", "table": new_table}

# --- БРОНИРОВАНИЕ ---

@router.post("/bookings")
def create_booking(table_id: int, user_id: int, db: Session = Depends(get_db)):
    # 1. Проверяем, существует ли столик
    table = db.query(models.Table).filter(models.Table.id == table_id).first()
    if not table:
        raise HTTPException(status_code=404, detail="Столик не найден")
    
    # 2. Проверяем, не занят ли он
    if table.is_occupied:
        raise HTTPException(status_code=400, detail="Этот столик уже занят")
    
    # 3. Создаем запись в истории бронирований (таблица Booking)
    # Убедись, что в models.py у тебя есть класс Booking с полями table_id и user_id
    new_booking = models.Booking(table_id=table_id, user_id=user_id)
    db.add(new_booking)
    
    # 4. Меняем статус столика на "занят"
    table.is_occupied = True
    
    db.commit()
    return {"message": "Успешно забронировано", "table_id": table_id, "user_id": user_id}

# --- ИСТОРИЯ ПОЛЬЗОВАТЕЛЯ ---

@router.get("/user/{user_id}/bookings")
def get_user_bookings(user_id: int, db: Session = Depends(get_db)):
    # Получаем все бронирования пользователя вместе с данными о столах
    # (Если в моделях настроены relationships, это будет работать еще лучше)
    bookings = db.query(models.Booking).filter(models.Booking.user_id == user_id).all()
    
    # Маленький хак: добавим номер стола в ответ для фронтенда
    result = []
    for b in bookings:
        table = db.query(models.Table).filter(models.Table.id == b.table_id).first()
        result.append({
            "id": b.id,
            "table_number": table.number if table else "Неизвестно",
            "status": "Забронировано"
        })
    return result

# --- АВТОРИЗАЦИЯ ---

@router.post("/register")
def register(username: str, phone: str, password: str, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(models.User.username == username).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Логин уже занят")
    
    new_user = models.User(username=username, phone=phone, password=password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"message": "Регистрация успешна", "user": {"id": new_user.id, "username": new_user.username}}

@router.post("/login")
def login(username: str, password: str, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == username, models.User.password == password).first()
    if not user:
        raise HTTPException(status_code=401, detail="Неверный логин или пароль")
    return {
        "user": {
            "id": user.id, 
            "username": user.username, 
            "phone": user.phone,
            "is_admin": user.is_admin
        }
    }