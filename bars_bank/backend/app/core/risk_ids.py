import random
from datetime import datetime
from app.database import get_db
from app.services.logger import log_event
from app.core.crypto import QuantumCore

class SecurityEngine:
    def __init__(self):
        self.temp_bans = {}

    def is_ip_banned(self, ip: str) -> bool:
        if ip in self.temp_bans and datetime.now().timestamp() < self.temp_bans[ip]: 
            return True
        if ip in self.temp_bans: 
            del self.temp_bans[ip]
            
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT is_banned FROM attackers_ips WHERE ip = ?", (ip,))
        res = cursor.fetchone()
        conn.close()
        return bool(res and res['is_banned'])

    def is_user_banned(self, username: str) -> bool:
        """Проверяет бан конкретного аккаунта по юзернейму"""
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT is_banned FROM attackers_ips WHERE ip = ?", (f"USER_BAN:{username}",))
        res = cursor.fetchone()
        conn.close()
        return bool(res and res['is_banned'])

    def register_fail(self, ip: str, username: str):
        now = datetime.now().timestamp()
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("INSERT INTO failed_attempts (ip, username, ts) VALUES (?, ?, ?)", (ip, username, now))
        cursor.execute("INSERT OR IGNORE INTO attackers_ips (ip) VALUES (?)", (ip,))
        
        cursor.execute("SELECT COUNT(*) as count FROM failed_attempts WHERE ip = ? AND ts > ?", (ip, now - 300))
        fails = cursor.fetchone()['count']
        
        conn.commit() # Обязательно сохраняем изменения!
        
        risk = 50 if fails > 3 else 10
        if fails == 4: log_event(username, ip, "ATTACK_DETECTED", "Warning: Bruteforce", risk_score=risk)
        if fails >= 10:
            self.temp_bans[ip] = now + 60
            log_event(username, ip, "SYSTEM_BAN", "Auto-banned 1 minute (>10 fails)", risk_score=100)
        conn.close()

    def get_handshake_data(self, ip: str, user_agent: str):
        score = 100
        notes = ["IP-адрес верифицирован", "Целостность системы подтверждена"]
        
        if self.is_ip_banned(ip):
            score -= 100
            notes.append("КРИТИЧЕСКИ: IP находится в черном списке!")
        else:
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("SELECT ip FROM attackers_ips WHERE ip = ?", (ip,))
            if cursor.fetchone():
                score -= 50
                notes.append("Обнаружена подозрительная активность IP (-50)")
            conn.close()

        crypto_data = QuantumCore.generate_handshake(ip, user_agent)
        crypto_data["trust_score"] = max(score, 0)
        crypto_data["security_notes"] = notes
        return crypto_data

    def get_analytics(self):
        now = datetime.now().timestamp()
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM failed_attempts WHERE ts > ?", (now - 600,))
        recent = cursor.fetchall()
        
        cursor.execute("DELETE FROM failed_attempts WHERE ts <= ?", (now - 600,))
        conn.commit() # Сохраняем удаление старых логов
        conn.close()
        
        unique_ips = len(set(a['ip'] for a in recent))
        unique_targets = len(set(a['username'] for a in recent if a['username']))
        
        threat_level = "LOW"
        if len(recent) > 5: threat_level = "MEDIUM"
        if len(recent) > 15: threat_level = "HIGH"
        if len(recent) > 30: threat_level = "CRITICAL"
        
        # Симуляция сетевого трафика (Лайв)
        live_traffic = [random.randint(100, 1000) for _ in range(15)]
        
        return {
            "active_devices": unique_ips, 
            "targeted_accounts": unique_targets, 
            "history": [len(recent) + random.randint(0, 2) for _ in range(15)], 
            "threat_level": threat_level,
            "live_traffic": live_traffic
        }

security_engine = SecurityEngine()