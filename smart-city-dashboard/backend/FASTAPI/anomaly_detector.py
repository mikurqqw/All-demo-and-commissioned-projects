"""
anomaly_detector.py — быстрое обнаружение аномалий по правилам.

Работает БЕЗ ИИ — мгновенно.
Используется для:
  1. Подсветки виджетов красным/жёлтым на фронтенде
  2. Предфильтрации перед отправкой в ИИ (не гонять ИИ если всё норма)
  3. Быстрых алертов пока ИИ думает
"""

from typing import Optional


# ── Пороговые значения ────────────────────────────────────────────────────────

THRESHOLDS = {
    "traffic_score":       {"warning": 60,   "critical": 80},
    "aqi":                 {"warning": 100,  "critical": 150},
    "pm25":                {"warning": 35,   "critical": 75},
    "power_load_pct":      {"warning": 85,   "critical": 95},
    "incidents_critical":  {"warning": 1,    "critical": 3},
    "cameras_offline":     {"warning": 5,    "critical": 20},
    "active_accidents":    {"warning": 2,    "critical": 5},
    "heating_complaints":  {"warning": 20,   "critical": 50},
    "avg_response_time":   {"warning": 12,   "critical": 20},  # минут
    "noise_db":            {"warning": 70,   "critical": 80},
}


def get_thresholds() -> dict:
    """Возвращает пороги — фронтенд использует для цветовой индикации"""
    return THRESHOLDS


def _level(value: float, key: str) -> str:
    """Возвращает 'normal' | 'warning' | 'critical' для значения"""
    t = THRESHOLDS.get(key)
    if not t:
        return "normal"
    if value >= t["critical"]:
        return "critical"
    if value >= t["warning"]:
        return "warning"
    return "normal"


def _alert(severity: str, category: str, message: str, value=None, threshold=None) -> dict:
    alert = {"severity": severity, "category": category, "message": message}
    if value is not None:
        alert["value"] = value
    if threshold is not None:
        alert["threshold"] = threshold
    return alert


def detect_anomalies(city_data: dict) -> dict:
    """
    Анализирует все городские данные и возвращает список аномалий.

    Вызывается из ai_analysis.py перед запросом к ИИ.
    Если аномалий нет — ИИ можно не вызывать вообще (экономит время).

    Returns:
        {
            "overall_status": "normal" | "warning" | "critical",
            "alerts": [...],
            "needs_ai_analysis": bool,   # True если есть что анализировать
            "scores": {...}              # числовые уровни для каждой сферы
        }
    """
    alerts = []
    scores = {}

    # ── ТРАНСПОРТ ─────────────────────────────────────────────────────────────
    t = city_data.get("transport", {})
    ts = t.get("traffic_score", 0)
    t_level = _level(ts, "traffic_score")
    scores["transport"] = t_level

    if t_level == "critical":
        alerts.append(_alert("ВЫСОКИЙ", "Транспорт",
            f"Критическая загрузка трафика: {ts}/100. Коллапс дорожной сети.",
            ts, THRESHOLDS["traffic_score"]["critical"]))
    elif t_level == "warning":
        alerts.append(_alert("СРЕДНИЙ", "Транспорт",
            f"Повышенная загрузка трафика: {ts}/100.",
            ts, THRESHOLDS["traffic_score"]["warning"]))

    incidents = t.get("incidents", 0)
    if incidents >= 5:
        alerts.append(_alert("СРЕДНИЙ", "Транспорт",
            f"Высокое число дорожных инцидентов: {incidents}"))

    buses_delayed = t.get("public_transport", {}).get("buses_delayed", 0)
    if buses_delayed >= 20:
        alerts.append(_alert("СРЕДНИЙ", "Транспорт",
            f"Массовые задержки автобусов: {buses_delayed} маршрутов"))

    # ── ЭКОЛОГИЯ ──────────────────────────────────────────────────────────────
    e = city_data.get("ecology", {})
    aqi = e.get("aqi", 0)
    e_level = _level(aqi, "aqi")
    scores["ecology"] = e_level

    if e_level == "critical":
        alerts.append(_alert("ВЫСОКИЙ", "Экология",
            f"Критическое качество воздуха: AQI {aqi}. Опасно для здоровья.",
            aqi, THRESHOLDS["aqi"]["critical"]))
    elif e_level == "warning":
        alerts.append(_alert("СРЕДНИЙ", "Экология",
            f"Ухудшение качества воздуха: AQI {aqi}.",
            aqi, THRESHOLDS["aqi"]["warning"]))

    pm25 = e.get("pm25", 0)
    pm_level = _level(pm25, "pm25")
    if pm_level != "normal":
        alerts.append(_alert(
            "ВЫСОКИЙ" if pm_level == "critical" else "СРЕДНИЙ",
            "Экология",
            f"Превышение PM2.5: {pm25} мкг/м³ (норма < 35)"))

    noise = e.get("noise_db", 0)
    if _level(noise, "noise_db") != "normal":
        alerts.append(_alert("НИЗКИЙ", "Экология",
            f"Повышенный уровень шума: {noise} дБ"))

    # ── БЕЗОПАСНОСТЬ ──────────────────────────────────────────────────────────
    s = city_data.get("safety", {})
    inc_crit = s.get("incidents_critical", 0)
    s_level = _level(inc_crit, "incidents_critical")
    scores["safety"] = s_level

    if s_level == "critical":
        alerts.append(_alert("ВЫСОКИЙ", "Безопасность",
            f"Критическое число экстренных инцидентов: {inc_crit}"))
    elif s_level == "warning":
        alerts.append(_alert("СРЕДНИЙ", "Безопасность",
            f"Зафиксированы критические инциденты: {inc_crit}"))

    cams_off = s.get("cameras_offline", 0)
    if _level(cams_off, "cameras_offline") != "normal":
        alerts.append(_alert("НИЗКИЙ", "Безопасность",
            f"Не работает {cams_off} камер видеонаблюдения"))

    response_t = s.get("avg_response_time_min", 0)
    if _level(response_t, "avg_response_time") != "normal":
        alerts.append(_alert("СРЕДНИЙ", "Безопасность",
            f"Замедленное реагирование: {response_t} мин (норма < 12)"))

    # ── ЖКХ ───────────────────────────────────────────────────────────────────
    u = city_data.get("utilities", {})
    power_load = u.get("power", {}).get("load_pct", 0)
    u_level = _level(power_load, "power_load_pct")
    scores["utilities"] = u_level

    if u_level == "critical":
        alerts.append(_alert("ВЫСОКИЙ", "ЖКХ",
            f"Критическая загрузка электросети: {power_load}%. Риск отключений.",
            power_load, THRESHOLDS["power_load_pct"]["critical"]))
    elif u_level == "warning":
        alerts.append(_alert("СРЕДНИЙ", "ЖКХ",
            f"Высокая загрузка электросети: {power_load}%",
            power_load, THRESHOLDS["power_load_pct"]["warning"]))

    if not u.get("water", {}).get("pressure_ok", True):
        alerts.append(_alert("СРЕДНИЙ", "ЖКХ",
            "Нарушение давления водоснабжения"))

    heat_complaints = u.get("heating", {}).get("complaints_24h", 0)
    if _level(heat_complaints, "heating_complaints") != "normal":
        alerts.append(_alert("СРЕДНИЙ", "ЖКХ",
            f"Массовые жалобы на отопление: {heat_complaints} за 24ч"))

    water_acc = u.get("water", {}).get("accidents", 0)
    power_out = u.get("power", {}).get("outages_active", 0)
    if water_acc + power_out >= 5:
        alerts.append(_alert("ВЫСОКИЙ", "ЖКХ",
            f"Одновременно активны {water_acc + power_out} аварий ЖКХ"))

    # ── Итог ──────────────────────────────────────────────────────────────────
    has_critical = any(a["severity"] == "ВЫСОКИЙ" for a in alerts)
    has_warning = any(a["severity"] == "СРЕДНИЙ" for a in alerts)

    if has_critical:
        overall = "critical"
    elif has_warning:
        overall = "warning"
    else:
        overall = "normal"

    return {
        "overall_status": overall,
        "alerts": alerts,
        "needs_ai_analysis": overall != "normal",
        "alert_count": len(alerts),
        "scores": scores,
    }
