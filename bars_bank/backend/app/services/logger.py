from datetime import datetime
from app.database import get_db

def log_event(username: str, ip: str, action: str, result: str, risk_score: int = 0):
    """Универсальный логер событий безопасности в БД (Оптимизирован для SQLite)"""
    conn = get_db()
    cursor = conn.cursor()
    ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    # Заменяем %s на ? и добавляем conn.commit(), иначе логи не сохранятся!
    cursor.execute(
        "INSERT INTO logs (username, ip, action, status, timestamp) VALUES (?, ?, ?, ?, ?)",
        (username, ip, action, f"{result} [Risk: {risk_score}]", ts)
    )
    conn.commit() 
    conn.close()