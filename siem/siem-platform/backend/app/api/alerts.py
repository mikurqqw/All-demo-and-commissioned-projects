from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, delete
from datetime import datetime, timedelta
from typing import List, Optional

from app.db.session import get_db
from app.models.alert import Alert
from app.models.core import BlacklistedIP

router = APIRouter()

# --- СХЕМЫ ДАННЫХ ---
class AlertCreate(BaseModel):
    message: str
    severity: str

class AlertCollect(BaseModel):
    machine_name: Optional[str] = "Unknown"
    message: Optional[str] = "No message"
    severity: Optional[str] = "INFO"
    type: Optional[str] = "System"

# ==========================================
# 1. ПРИЕМ ЛОГОВ (ИСПРАВЛЕНО ВРЕМЯ)
# ==========================================
@router.post("/collect")
async def collect_alert(data: AlertCollect, db: AsyncSession = Depends(get_db)):
    try:
        new_alert = Alert(
            message=f"[{data.machine_name}] {data.message}",
            severity=data.severity.upper() if data.severity else "INFO",
            status="Open",
            # ИСПОЛЬЗУЕМ МЕСТНОЕ ВРЕМЯ ВМЕСТО UTC
            timestamp=datetime.now() 
        )
        db.add(new_alert)
        await db.commit()
        return {"status": "success", "message": "Alert logged"}
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

# ==========================================
# 2. ИСТОРИЯ ИНЦИДЕНТОВ
# ==========================================
@router.get("/history")
async def get_alerts_history(limit: int = 100, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Alert).order_by(Alert.id.desc()).limit(limit)
    )
    return result.scalars().all()

@router.post("/{alert_id}/resolve")
async def resolve_alert(alert_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Alert).where(Alert.id == alert_id))
    alert = result.scalar_one_or_none()
    if alert:
        alert.status = "Resolved"
        await db.commit()
        return {"status": "success"}
    raise HTTPException(status_code=404)

# ==========================================
# 3. АНАЛИТИКА (ИСПРАВЛЕНО ВРЕМЯ)
# ==========================================
@router.get("/stats")
async def get_alert_stats(db: AsyncSession = Depends(get_db)):
    try:
        # Считаем последние 24 часа по местному времени
        now = datetime.now()
        twenty_four_hours_ago = now - timedelta(hours=24)
        
        result = await db.execute(
            select(
                func.strftime('%H:00', Alert.timestamp).label('hour'),
                func.count(Alert.id).label('count')
            )
            .where(Alert.timestamp >= twenty_four_hours_ago)
            .group_by('hour')
            .order_by('hour')
        )
        stats = result.all()
        return [{"name": row.hour, "alerts": row.count} for row in stats] if stats else []
    except Exception:
        return []

# ==========================================
# 4. ЧЕРНЫЙ СПИСОК И ЭКСПОРТ
# ==========================================
@router.get("/blacklist")
async def get_blacklist(db: AsyncSession = Depends(get_db)):
    # Очистка банов по местному времени
    await db.execute(delete(BlacklistedIP).where(BlacklistedIP.expires_at < datetime.now()))
    await db.commit()
    result = await db.execute(select(BlacklistedIP).order_by(BlacklistedIP.id.desc()))
    return result.scalars().all()

@router.get("/export")
async def export_logs_txt(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Alert).order_by(Alert.id.desc()))
    alerts = result.scalars().all()
    file_content = "=== SIEM REPORT ===\n"
    for a in alerts:
        # Форматируем время выгрузки красиво
        t = a.timestamp.strftime('%Y-%m-%d %H:%M:%S') if a.timestamp else "N/A"
        file_content += f"[{t}] [{a.severity}] {a.message}\n"
    return Response(content=file_content, media_type="text/plain")