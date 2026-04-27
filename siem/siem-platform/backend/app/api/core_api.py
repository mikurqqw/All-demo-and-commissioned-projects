from fastapi import APIRouter, Depends, HTTPException
import secrets
from datetime import datetime
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.db.session import get_db

# Импортируем все модели
from app.models.core import Asset, Rule, SystemSettings, ApiKey, ProtectedSite

router = APIRouter()

# --- СХЕМЫ ДАННЫХ (PYDANTIC) ---
class RuleCreate(BaseModel):
    name: str
    condition: str
    severity: str

class AssetCreate(BaseModel):
    name: str
    ip: str
    os: str

class SettingsUpdate(BaseModel):
    tg_enabled: bool
    tg_bot_token: str
    tg_chat_id: str

class ApiKeyCreate(BaseModel):
    name: str

class SiteCreate(BaseModel):
    domain: str

# ==========================================
# ENDPOINTS ДЛЯ АКТИВОВ (ASSETS / ENDPOINTS)
# ==========================================
@router.get("/assets")
async def get_assets(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Asset).order_by(Asset.id.desc()))
    return result.scalars().all()

@router.post("/assets")
async def create_asset(asset: AssetCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Asset).where(Asset.ip == asset.ip))
    existing_asset = result.scalar_one_or_none()
    
    if existing_asset:
        existing_asset.status = "Online"
        existing_asset.name = asset.name
        existing_asset.os = asset.os
        await db.commit()
        return {"status": "updated", "id": existing_asset.id}
        
    new_asset = Asset(name=asset.name, ip=asset.ip, os=asset.os, status="Online", load="Normal")
    db.add(new_asset)
    await db.commit()
    await db.refresh(new_asset)
    return {"status": "registered", "id": new_asset.id}

@router.delete("/assets/{asset_id}")
async def delete_asset(asset_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Asset).where(Asset.id == asset_id))
    asset = result.scalar_one_or_none()
    if asset:
        await db.delete(asset)
        await db.commit()
        return {"status": "success"}
    return {"status": "error", "message": "Asset not found"}

# ==========================================
# ENDPOINTS ДЛЯ ЗАЩИЩАЕМЫХ САЙТОВ (WAF)
# ==========================================
@router.get("/sites")
async def get_sites(db: AsyncSession = Depends(get_db)):
    """Получить список всех защищаемых сайтов"""
    result = await db.execute(select(ProtectedSite).order_by(ProtectedSite.id.desc()))
    return result.scalars().all()

@router.post("/sites")
async def create_site(data: SiteCreate, db: AsyncSession = Depends(get_db)):
    """Добавить новый сайт под защиту"""
    new_site = ProtectedSite(
        domain=data.domain,
        status="Pending", 
        waf_active=True,
        threats_blocked=0
    )
    db.add(new_site)
    await db.commit()
    await db.refresh(new_site)
    return new_site

@router.delete("/sites/{site_id}")
async def delete_site(site_id: int, db: AsyncSession = Depends(get_db)):
    """Удалить сайт из-под защиты"""
    result = await db.execute(select(ProtectedSite).where(ProtectedSite.id == site_id))
    site = result.scalar_one_or_none()
    if site:
        await db.delete(site)
        await db.commit()
        return {"status": "success"}
    return {"status": "error", "message": "Site not found"}

# ==========================================
# ENDPOINTS ДЛЯ ПРАВИЛ (RULES)
# ==========================================
@router.get("/rules")
async def get_rules(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Rule))
    return result.scalars().all()

@router.post("/rules/{rule_id}/toggle")
async def toggle_rule(rule_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Rule).where(Rule.id == rule_id))
    rule = result.scalar_one_or_none()
    if rule:
        rule.active = not rule.active
        await db.commit()
        return {"status": "success", "active": rule.active}
    return {"status": "error", "message": "Rule not found"}

@router.post("/rules/create")
async def create_rule(rule: RuleCreate, db: AsyncSession = Depends(get_db)):
    new_rule = Rule(name=rule.name, condition=rule.condition, severity=rule.severity, active=True)
    db.add(new_rule)
    await db.commit()
    await db.refresh(new_rule)
    return {"status": "success", "id": new_rule.id}

# ==========================================
# ENDPOINTS ДЛЯ НАСТРОЕК (SETTINGS)
# ==========================================
@router.get("/settings")
async def get_settings(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(SystemSettings).where(SystemSettings.id == 1))
    settings = result.scalar_one_or_none()
    
    if not settings:
        settings = SystemSettings(id=1, tg_enabled=False, tg_bot_token="", tg_chat_id="")
        db.add(settings)
        await db.commit()
        await db.refresh(settings)
    return settings

@router.post("/settings")
async def update_settings(update_data: SettingsUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(SystemSettings).where(SystemSettings.id == 1))
    settings = result.scalar_one_or_none()
    if settings:
        settings.tg_enabled = update_data.tg_enabled
        settings.tg_bot_token = update_data.tg_bot_token
        settings.tg_chat_id = update_data.tg_chat_id
        await db.commit()
        return {"status": "success"}
    return {"status": "error"}

@router.post("/settings/test-tg")
async def test_tg(update_data: SettingsUpdate):
    from app.services.telegram import send_telegram_alert
    send_telegram_alert(update_data.tg_bot_token, update_data.tg_chat_id, "Test connection from SIEM Core successful! ✅")
    return {"status": "sent"}

# ==========================================
# ENDPOINTS ДЛЯ API КЛЮЧЕЙ (API KEYS)
# ==========================================
@router.get("/apikeys")
async def get_apikeys(db: AsyncSession = Depends(get_db)):
    """Получить все ключи"""
    result = await db.execute(select(ApiKey))
    return result.scalars().all()

@router.post("/apikeys")
async def create_apikey(data: ApiKeyCreate, db: AsyncSession = Depends(get_db)):
    """Сгенерировать новый боевой ключ"""
    new_token = f"siem_live_{secrets.token_hex(16)}"
    db_key = ApiKey(
        name=data.name,
        key=new_token,
        created_at=datetime.now().strftime("%Y-%m-%d %H:%M")
    )
    db.add(db_key)
    await db.commit()
    await db.refresh(db_key)
    return db_key

@router.delete("/apikeys/{key_id}")
async def delete_apikey(key_id: int, db: AsyncSession = Depends(get_db)):
    """Удалить ключ"""
    result = await db.execute(select(ApiKey).where(ApiKey.id == key_id))
    key = result.scalar_one_or_none()
    if key:
        await db.delete(key)
        await db.commit()
        return {"status": "success"}
    return {"status": "error", "message": "Key not found"}