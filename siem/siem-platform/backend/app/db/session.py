from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from app.core.config import settings

print("[DEBUG] Loading app.db.session and exporting session_factory...")

# Настройка движка
engine = create_async_engine(
    settings.DATABASE_URL, 
    connect_args={"check_same_thread": False}
)

# Вот эта переменная ДОЛЖНА быть видна всем
session_factory = async_sessionmaker(
    bind=engine, 
    class_=AsyncSession, 
    expire_on_commit=False
)

class Base(DeclarativeBase):
    pass

async def get_db():
    async with session_factory() as session:
        yield session