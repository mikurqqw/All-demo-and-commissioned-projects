import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import delete, update, func
import psutil
from datetime import datetime, timedelta

from app.core.config import settings
from app.db.session import engine, Base, get_db
from app.models.core import ProtectedSite, BlacklistedIP
from app.models.alert import Alert

from app.api import auth, websocket, alerts, core_api, ai
from app.services.ai_background import auto_analyze_threats
from app.services.firewall_manager import auto_unban_ips
from app.api.websocket import manager
from app.services.waf_engine import analyze_payload

# --- СХЕМЫ ---
class SiteCreate(BaseModel):
    domain: str

# --- LIFESPAN ---
@asynccontextmanager
async def lifespan(app: FastAPI):
    print("🚀 SIEM Core: Initializing systems...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    ai_task = asyncio.create_task(auto_analyze_threats())
    fw_task = asyncio.create_task(auto_unban_ips())
    
    print("✅ SIEM Core: Systems online.")
    yield
    
    ai_task.cancel()
    fw_task.cancel()
    print("🛑 SIEM Core: Shutting down...")

app = FastAPI(title=settings.PROJECT_NAME, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- АССЕТЫ ---
@app.get("/api/core/sites")
async def get_sites(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(ProtectedSite))
    return result.scalars().all()

@app.post("/api/core/sites")
async def add_site(site_data: SiteCreate, db: AsyncSession = Depends(get_db)):
    new_site = ProtectedSite(
        domain=site_data.domain,
        status="Protected",
        waf_active=True,
        threats_blocked=0
    )
    db.add(new_site)
    await db.commit()
    await db.refresh(new_site)
    return new_site

@app.delete("/api/core/sites/{site_id}")
async def delete_site(site_id: int, db: AsyncSession = Depends(get_db)):
    await db.execute(delete(ProtectedSite).where(ProtectedSite.id == site_id))
    await db.commit()
    return {"status": "deleted"}

# --- WAF ENGINE ---
@app.get("/api/alerts/check-ip")
async def check_ip_status(ip: str, db: AsyncSession = Depends(get_db)):
    await db.execute(delete(BlacklistedIP).where(BlacklistedIP.expires_at < datetime.now()))
    await db.commit()
    result = await db.execute(select(BlacklistedIP).where(BlacklistedIP.ip_address == ip))
    ban = result.scalar_one_or_none()
    if ban:
        return {"banned": True, "reason": ban.reason, "expires_at": ban.expires_at}
    return {"banned": False}

@app.post("/api/alerts/waf-collect")
async def collect_waf_event(site_id: int, payload: str, ip: str = "127.0.0.1", db: AsyncSession = Depends(get_db)):
    attack_type = analyze_payload(payload)
    if attack_type:
        await db.execute(
            update(ProtectedSite)
            .where(ProtectedSite.id == site_id)
            .values(threats_blocked=ProtectedSite.threats_blocked + 1, status="Under Attack")
        )
        ban_duration = timedelta(seconds=30) 
        new_ban = BlacklistedIP(
            ip_address=ip,
            reason=f"WAF Block: {attack_type}",
            banned_at=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            expires_at=datetime.now() + ban_duration 
        )
        db.add(new_ban)
        message = f"[WAF] Атака {attack_type} с IP {ip}. Заблокирован на 30с. Payload: {payload}"
        new_alert = Alert(
            message=message, severity="CRITICAL", status="Open", timestamp=datetime.now()
        )
        db.add(new_alert)
        await db.commit()
        await db.refresh(new_alert)
        if manager.active_connections:
            await manager.broadcast({
                "type": "NEW_ALERT", 
                "data": {"message": new_alert.message, "severity": "CRITICAL", "id": new_alert.id}
            })
        return {"status": "blocked", "attack": attack_type}
    return {"status": "allowed"}

# --- СТАТИСТИКА ---
@app.get("/")
async def root():
    return {"status": "SIEM Online", "time": datetime.now().isoformat()}

@app.get("/api/system/stats")
async def get_system_stats():
    try:
        ram = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        return {
            "cpu": psutil.cpu_percent(interval=0.1),
            "ram": ram.percent,
            "ram_gb": round(ram.used / (1024**3), 1),
            "ram_total_gb": round(ram.total / (1024**3), 1),
            "disk": disk.percent,
            "disk_gb": round(disk.used / (1024**3), 1),
            "disk_total_gb": round(disk.total / (1024**3), 1)
        }
    except Exception:
        return {"cpu": 0, "ram": 0, "ram_gb": 0, "ram_total_gb": 0, "disk": 0, "disk_gb": 0, "disk_total_gb": 0}

@app.get("/api/system/dashboard-summary")
async def get_dashboard_summary(db: AsyncSession = Depends(get_db)):
    sites = await db.execute(select(func.count(ProtectedSite.id)))
    waf_blocks = await db.execute(select(func.count(Alert.id)).where(Alert.message.like('%[WAF]%')))
    bans = await db.execute(select(func.count(BlacklistedIP.id)))
    return {
        "protected_sites": sites.scalar() or 0,
        "waf_blocks": waf_blocks.scalar() or 0,
        "auto_bans": bans.scalar() or 0,
        "uptime": "99.9%"
    }

# --- ПОДКЛЮЧЕНИЕ РОУТЕРОВ ---
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(websocket.router) 
app.include_router(alerts.router, prefix="/api/alerts", tags=["alerts"])
app.include_router(core_api.router, prefix="/api/core", tags=["core"])
app.include_router(ai.router, prefix="/api/ai", tags=["ai"])