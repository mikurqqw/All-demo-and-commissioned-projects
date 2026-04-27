import asyncio
# Импортируем session_factory, как указано в твоем логе
from app.db.session import session_factory 
from app.models.user import User
from app.core.security import get_password_hash
from sqlalchemy.future import select

async def run():
    async with session_factory() as db:
        res = await db.execute(select(User).where(User.email == "admin@siem.local"))
        user = res.scalars().first()
        
        if not user:
            user = User(email="admin@siem.local", full_name="Admin", role="admin")
            db.add(user)
        
        user.hashed_password = get_password_hash("admin123")
        user.role = "admin" 
        await db.commit()
        print("\n--- СИСТЕМА ОБНОВЛЕНА ---")
        print("Логин: admin@siem.local")
        print("Пароль: admin123")

if __name__ == "__main__":
    asyncio.run(run())