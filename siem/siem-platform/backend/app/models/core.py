from sqlalchemy import String, Boolean, Integer, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base
from datetime import datetime

class Asset(Base):
    __tablename__ = "assets"
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String, index=True)
    ip: Mapped[str] = mapped_column(String, unique=True, index=True)
    os: Mapped[str] = mapped_column(String)
    status: Mapped[str] = mapped_column(String, default="Offline")
    load: Mapped[str] = mapped_column(String, default="Normal")

class Rule(Base):
    __tablename__ = "rules"
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String)
    condition: Mapped[str] = mapped_column(String)
    severity: Mapped[str] = mapped_column(String)
    active: Mapped[bool] = mapped_column(Boolean, default=True)

class SystemSettings(Base):
    __tablename__ = "settings"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    tg_enabled: Mapped[bool] = mapped_column(Boolean, default=False)
    tg_bot_token: Mapped[str] = mapped_column(String, nullable=True, default="")
    tg_chat_id: Mapped[str] = mapped_column(String, nullable=True, default="")
    admin_name: Mapped[str] = mapped_column(String, default="Тёмыч(admin)")
    admin_email: Mapped[str] = mapped_column(String, default="admin@siem.local")
    language: Mapped[str] = mapped_column(String, default="ru")

class ApiKey(Base):
    __tablename__ = "api_keys"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String)
    key: Mapped[str] = mapped_column(String, unique=True, index=True)
    created_at: Mapped[str] = mapped_column(String)

class ProtectedSite(Base):
    __tablename__ = "protected_sites"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    domain: Mapped[str] = mapped_column(String, unique=True, index=True)
    status: Mapped[str] = mapped_column(String, default="Secure")
    waf_active: Mapped[bool] = mapped_column(Boolean, default=True)
    threats_blocked: Mapped[int] = mapped_column(Integer, default=0)

class BlacklistedIP(Base):
    __tablename__ = "blacklisted_ips"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    ip_address: Mapped[str] = mapped_column(String, unique=True, index=True)
    reason: Mapped[str] = mapped_column(String)
    banned_at: Mapped[str] = mapped_column(String)
    expires_at: Mapped[datetime] = mapped_column(DateTime, nullable=True)