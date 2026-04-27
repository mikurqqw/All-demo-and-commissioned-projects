import asyncio
from datetime import datetime
from sqlalchemy import delete
from app.db.session import session_factory
from app.models.core import BlacklistedIP

async def auto_unban_ips():
    """Фоновая задача: разбанивает IP, у которых истек срок"""
    while True:
        await asyncio.sleep(60) # Проверка каждую минуту
        
        async with session_factory() as db:
            try:
                # Удаляем все записи, где время истечения меньше текущего
                stmt = delete(BlacklistedIP).where(BlacklistedIP.expires_at <= datetime.now())
                await db.execute(stmt)
                await db.commit()
                # print("[FIREWALL] Expired bans cleared.")
            except Exception as e:
                print(f"[FIREWALL ERROR] {e}")