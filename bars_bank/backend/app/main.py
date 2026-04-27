import random
import uuid
import requests
import hashlib
import time
from fastapi import FastAPI, HTTPException, Request, Header
from fastapi.middleware.cors import CORSMiddleware

# Импорты из наших новых модулей
from app.database import get_db
from app.services.logger import log_event
from app.models import *
from app.core.risk_ids import security_engine
from app.core.crypto import TransactionSignature

app = FastAPI(title="Bars Bank Quantum-Secure Core")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

pending_otps = {}

# ==========================================
# ⚡ СИСТЕМА ХЭШ-КЭШИРОВАНИЯ ДАННЫХ
# ==========================================
USER_CACHE = {}
CACHE_TTL = 60  # Время жизни кэша в секундах

def get_cache_key(uname: str) -> str:
    return hashlib.sha256(uname.encode('utf-8')).hexdigest()

def invalidate_cache(uname: str):
    key = get_cache_key(uname)
    if key in USER_CACHE:
        del USER_CACHE[key]

# ==========================================
# ⚙️ АВТО-СОЗДАНИЕ СИСТЕМНЫХ АККАУНТОВ И ТАБЛИЦ (SQLITE)
# ==========================================
@app.on_event("startup")
def init_system_accounts():
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        cursor.executescript("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE NOT NULL, phone TEXT,
                password TEXT NOT NULL, role TEXT DEFAULT 'USER', balance REAL DEFAULT 0.0,
                last_ip TEXT, last_login DATETIME, is_staff INTEGER DEFAULT 0, color_pin TEXT, totp_secret TEXT
            );
            CREATE TABLE IF NOT EXISTS transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL, title TEXT, amount REAL NOT NULL,
                type TEXT, date DATETIME DEFAULT CURRENT_TIMESTAMP, icon TEXT
            );
            CREATE TABLE IF NOT EXISTS cards (
                id TEXT PRIMARY KEY, username TEXT NOT NULL, type TEXT DEFAULT 'VISA Quantum', theme TEXT DEFAULT 'dark'
            );
            CREATE TABLE IF NOT EXISTS goals (
                id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL, name TEXT NOT NULL, target REAL NOT NULL, current REAL DEFAULT 0.0
            );
            CREATE TABLE IF NOT EXISTS investments (
                id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL, ticker TEXT NOT NULL, invested REAL NOT NULL
            );
            CREATE TABLE IF NOT EXISTS notifications (
                id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT, text TEXT
            );
            CREATE TABLE IF NOT EXISTS logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT, ip TEXT, action TEXT, status TEXT, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS attackers_ips (
                id INTEGER PRIMARY KEY AUTOINCREMENT, ip TEXT UNIQUE, is_banned INTEGER DEFAULT 0, ban_reason TEXT
            );
            CREATE TABLE IF NOT EXISTS failed_attempts (
                id INTEGER PRIMARY KEY AUTOINCREMENT, ip TEXT NOT NULL, username TEXT, ts DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        """)

        cursor.execute("SELECT username FROM users WHERE username='director'")
        if not cursor.fetchone():
            cursor.execute("INSERT INTO users (username, phone, password, role, balance, is_staff) VALUES ('director', '+79990000001', 'director123', 'DIRECTOR', 0.0, 1)")
            
        cursor.execute("SELECT username FROM users WHERE username='admin'")
        if not cursor.fetchone():
            cursor.execute("INSERT INTO users (username, phone, password, role, balance, is_staff) VALUES ('admin', '+79990000002', 'admin123', 'ADMIN', 0.0, 1)")
            
        conn.commit()
        conn.close()
        print("🛡️ База данных SQLite готова! Системные аккаунты загружены в матрицу!")
    except Exception as e:
        print("❌ ОШИБКА инициализации SQLite:", e)

# ==========================================
# 🤖 ЭНДПОИНТ ИСКУССТВЕННОГО ИНТЕЛЛЕКТА 
# ==========================================
@app.post("/chat/ask")
async def ask_ollama(req: ChatRequest, request: Request, x_username: str = Header(None)):
    if not x_username: raise HTTPException(status_code=401)
    uname = x_username.lower()
    
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE username=?", (uname,))
        user_row = cursor.fetchone()
        if not user_row: 
            conn.close()
            raise HTTPException(status_code=401)
            
        user = dict(user_row)
        role = user["role"]
        balance = float(user["balance"])
        
        if role == "USER":
            cursor.execute("SELECT COALESCE(SUM(invested), 0) AS total FROM investments WHERE username=?", (uname,))
            portfolio = float(dict(cursor.fetchone())['total'])
            system_prompt = f"Ты ИИ-ассистент 'Bars Bank'. Клиент: {uname}. Баланс: {balance}$, Акции: {portfolio}$. Отвечай максимально кратко."
        else:
            analytics = security_engine.get_analytics()
            cursor.execute("SELECT COALESCE(SUM(balance), 0) AS total FROM users")
            total_balance = float(dict(cursor.fetchone())['total'])
            cursor.execute("SELECT COALESCE(SUM(current), 0) AS total FROM goals")
            total_goals = float(dict(cursor.fetchone())['total'])
            cursor.execute("SELECT COALESCE(SUM(invested), 0) AS total FROM investments")
            total_invested = float(dict(cursor.fetchone())['total'])
            total_liq = total_balance + total_goals + total_invested
            
            cursor.execute("SELECT COUNT(*) AS cnt FROM users WHERE role='USER'")
            total_users = int(dict(cursor.fetchone())['cnt'])
            cursor.execute("SELECT COUNT(*) AS cnt FROM logs")
            total_logs = int(dict(cursor.fetchone())['cnt'])

            system_prompt = (
                f"ВНИМАНИЕ! Ты - ИИ-контроллер 'Bars Bank'. Доступ: {role}. "
                f"Зарегистрировано: {total_users}. Ликвидность: {total_liq}$. Логи: {total_logs}. "
                f"Атак: {analytics['active_devices']}. Угроза: {analytics['threat_level']}."
            )
        conn.close()
    except Exception as e:
        system_prompt = "Ты ИИ 'Bars Bank'. Ошибка БД."

    payload = {"model": "qwen2", "messages": [{"role": "system", "content": system_prompt}, {"role": "user", "content": req.message}], "stream": False}
    
    try:
        response = requests.post("http://localhost:11434/api/chat", json=payload, timeout=3)
        response.raise_for_status()
        message = response.json().get("message", {})

        if "tool_calls" in message and message["tool_calls"]:
            tool_call = message["tool_calls"][0]
            func_name = tool_call["function"]["name"]
            args = tool_call["function"]["arguments"]

            if func_name == "ban_account":
                target_uname = args.get("username", "").lower()
                reason = args.get("reason", "Решение ИИ")
                if target_uname in ["admin", "director"]: return {"reply": "❌ Ошибка: Нет прав."}
                
                conn = get_db()
                cursor = conn.cursor()
                cursor.execute("INSERT INTO attackers_ips (ip, is_banned, ban_reason) VALUES (?, 1, ?) ON CONFLICT(ip) DO UPDATE SET is_banned=1, ban_reason=?", (f"USER_BAN:{target_uname}", reason, reason))
                conn.commit()
                conn.close()
                log_event("AI_CORE", request.client.host, "AI_AUTO_BAN", f"AI Banned {target_uname}", 100)
                return {"reply": f"🛡️ Аккаунт {target_uname} заблокирован."}
                
            if func_name == "unban_account":
                target_uname = args.get("username", "").lower()
                conn = get_db()
                cursor = conn.cursor()
                cursor.execute("UPDATE attackers_ips SET is_banned=0 WHERE ip=?", (f"USER_BAN:{target_uname}",))
                conn.commit()
                conn.close()
                return {"reply": f"✅ Аккаунт {target_uname} разблокирован."}

        return {"reply": message.get("content", "Ошибка генерации.")}
    except requests.exceptions.RequestException:
        return {"reply": f"🤖 Оффлайн режим ИИ. Сервер недоступен."}

# ==========================================
# 🛡️ АВТОРИЗАЦИЯ И РЕГИСТРАЦИЯ
# ==========================================
@app.post("/security/handshake")
async def security_handshake(req: HandshakeRequest, request: Request):
    client_ip = request.client.host
    sec_data = security_engine.get_handshake_data(client_ip, req.user_agent)
    if sec_data["trust_score"] < 40:
        raise HTTPException(status_code=403, detail="Доступ заблокирован")
    return {"status": "SECURE_CONNECTION", "profile": sec_data}

@app.post("/register")
async def register(req: RegisterRequest, request: Request):
    uname = req.username.lower()
    if not req.phone.startswith("+7"): raise HTTPException(status_code=400, detail="Номер должен начинаться с +7")
        
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT username FROM users WHERE username=?", (uname,))
    if cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=400, detail="Этот логин занят")
    
    cursor.execute("INSERT INTO users (username, phone, password, role, balance) VALUES (?, ?, ?, 'USER', 0.0)", (uname, req.phone, req.password))
    cursor.execute("INSERT INTO notifications (username, text) VALUES (?, ?)", (uname, "Добро пожаловать в Bars Bank!"))
    conn.commit()
    conn.close()
    return {"status": "SUCCESS"}

@app.post("/login")
async def login(req: LoginRequest, request: Request):
    client_ip = request.client.host
    uname = req.username.lower()
    is_staff = uname in ["admin", "director"]

    if not is_staff:
        if security_engine.is_ip_banned(client_ip) or security_engine.is_user_banned(uname):
            raise HTTPException(status_code=403, detail="Доступ заблокирован.")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE username=?", (uname,))
    user_row = cursor.fetchone()
    
    if not user_row or dict(user_row)["password"] != req.password:
        if not is_staff: security_engine.register_fail(client_ip, req.username)
        conn.close()
        raise HTTPException(status_code=401, detail="Неверный логин или пароль")
    
    cursor.execute("UPDATE users SET last_ip=? WHERE username=?", (client_ip, uname))
    conn.commit()
    conn.close()
    
    otp = str(random.randint(1000, 9999))
    pending_otps[uname] = otp
    print(f"\n📟 [SMS-GATE] КОД ДЛЯ {uname.upper()}: {otp}\n")
    return {"status": "OTP_REQUIRED", "require_2fa": True}

@app.post("/staff/login")
async def staff_login(req: LoginRequest, request: Request):
    client_ip = request.client.host
    uname = req.username.lower()

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE username=? AND role IN ('ADMIN', 'DIRECTOR')", (uname,))
    user_row = cursor.fetchone()
    
    if not user_row or dict(user_row)["password"] != req.password:
        conn.close()
        raise HTTPException(status_code=401, detail="Неверный логин или пароль")
    
    user = dict(user_row)
    cursor.execute("UPDATE users SET last_ip=?, last_login=datetime('now') WHERE username=?", (client_ip, uname))
    conn.commit()
    conn.close()
    return {"status": "SUCCESS", "role": user["role"]}

@app.post("/login/verify")
async def verify_login(req: VerifyOTPRequest, request: Request):
    uname = req.username.lower()
    client_ip = request.client.host
    
    if uname in pending_otps and pending_otps[uname] == req.otp_code:
        del pending_otps[uname]
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE username=?", (uname,))
        user = dict(cursor.fetchone())
        
        cursor.execute("UPDATE users SET last_login=datetime('now') WHERE username=?", (uname,))
        cursor.execute("INSERT INTO notifications (username, text) VALUES (?, ?)", (uname, f"Вход выполнен. IP: {client_ip}"))
        conn.commit()
        conn.close()
        return {"status": "SUCCESS", "role": user["role"]}
        
    raise HTTPException(status_code=400, detail="Неверный код")

# ==========================================
# 📊 ЭНДПОИНТЫ ДИРЕКТОРА / АДМИНА
# ==========================================
@app.get("/admin/stats")
async def get_stats(x_username: str = Header(None)):
    if not x_username or x_username.lower() not in ["admin", "director"]: raise HTTPException(status_code=403)
    analytics = security_engine.get_analytics()
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT COALESCE(SUM(balance), 0) FROM users")
    total_balance = float(cursor.fetchone()[0] or 0.0)
    cursor.execute("SELECT COALESCE(SUM(current), 0) FROM goals")
    total_goals = float(cursor.fetchone()[0] or 0.0)
    cursor.execute("SELECT COALESCE(SUM(invested), 0) FROM investments")
    total_invested = float(cursor.fetchone()[0] or 0.0)
    
    cursor.execute("SELECT COUNT(*) FROM users WHERE role='USER'")
    total_users = int(cursor.fetchone()[0] or 0)
    conn.close()

    # 🔥 ЧТЕНИЕ РЕАЛЬНОГО ПРОЦЕССОРА
    try:
        import psutil
        cpu_load = psutil.cpu_percent(interval=0.1)
    except ImportError:
        cpu_load = random.randint(10, 25)
    
    return {
        "server_load": cpu_load, "threat_level": analytics["threat_level"],
        "active_attacks": analytics["active_devices"], "targeted_accounts": analytics["targeted_accounts"], 
        "total_liquidity": total_balance + total_goals + total_invested,
        "network_traffic": analytics["live_traffic"], "attack_history": analytics["history"],
        "total_users": total_users
    }

@app.get("/admin/users")
async def get_admin_users(x_username: str = Header(None)):
    if not x_username or x_username.lower() not in ["admin", "director"]: raise HTTPException(status_code=403)
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT username, phone, balance, last_ip, last_login FROM users WHERE role='USER'")
    users = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return [{"username": u['username'], "phone": u['phone'], "balance": float(u['balance']), "last_ip": u['last_ip'], "last_login": str(u['last_login']), "risk_score": random.randint(5,15)} for u in users]

@app.get("/admin/logs")
async def get_admin_logs(x_username: str = Header(None)):
    if not x_username or x_username.lower() not in ["admin", "director"]: raise HTTPException(status_code=403)
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT username as user, ip, action, status, timestamp FROM logs ORDER BY id DESC LIMIT 100")
    logs = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return logs

@app.post("/admin/ip/ban")
async def ban_ip(req: IPActionReq, request: Request, x_username: str = Header(None)):
    if not x_username or x_username.lower() not in ["admin", "director"]: raise HTTPException(status_code=403)
    conn = get_db()
    cursor = conn.cursor()
    
    if req.ip:
        cursor.execute("INSERT INTO attackers_ips (ip, is_banned, ban_reason) VALUES (?, 1, ?) ON CONFLICT(ip) DO UPDATE SET is_banned=1, ban_reason=?", (req.ip, req.reason, req.reason))
        log_event(x_username.lower(), request.client.host, "MANUAL_BAN", f"Banned IP {req.ip}: {req.reason}", 100)
    
    if req.username:
        target_uname = req.username.lower()
        if target_uname in ["admin", "director"]:
            conn.close()
            raise HTTPException(status_code=400, detail="Нельзя забанить системный аккаунт")
            
        cursor.execute("INSERT INTO attackers_ips (ip, is_banned, ban_reason) VALUES (?, 1, ?) ON CONFLICT(ip) DO UPDATE SET is_banned=1, ban_reason=?", (f"USER_BAN:{target_uname}", req.reason, req.reason))
        log_event(x_username.lower(), request.client.host, "MANUAL_BAN", f"Banned Account {target_uname}: {req.reason}", 100)

    conn.commit()
    conn.close()
    return {"status": "SUCCESS"}

@app.post("/admin/ip/unban")
async def unban_ip(req: IPActionReq, request: Request, x_username: str = Header(None)):
    if not x_username or x_username.lower() not in ["admin", "director"]: raise HTTPException(status_code=403)
    conn = get_db()
    cursor = conn.cursor()
    
    if req.ip:
        cursor.execute("UPDATE attackers_ips SET is_banned=0 WHERE ip=?", (req.ip,))
        log_event(x_username.lower(), request.client.host, "MANUAL_UNBAN", f"Unbanned IP {req.ip}", 0)
        
    if req.username:
        target_uname = req.username.lower()
        cursor.execute("UPDATE attackers_ips SET is_banned=0 WHERE ip=?", (f"USER_BAN:{target_uname}",))
        log_event(x_username.lower(), request.client.host, "MANUAL_UNBAN", f"Unbanned Account {target_uname}", 0)
        
    conn.commit()
    conn.close()
    return {"status": "SUCCESS"}

# ==========================================
# 👤 ЭНДПОИНТЫ ПОЛЬЗОВАТЕЛЯ (С КЭШЕМ)
# ==========================================
@app.get("/user/me")
async def get_me(x_username: str = Header(None)):
    uname = x_username.lower()
    cache_key = get_cache_key(uname)

    if cache_key in USER_CACHE:
        cached_data = USER_CACHE[cache_key]
        if time.time() - cached_data['timestamp'] < CACHE_TTL:
            print(f"⚡ Профиль {uname} загружен из Hash-Кэша!")
            return cached_data['data']

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT username, phone, role, balance FROM users WHERE username=?", (uname,))
    user_row = cursor.fetchone()
    if not user_row: conn.close(); raise HTTPException(status_code=401)
    
    user = dict(user_row)
    cursor.execute("SELECT * FROM transactions WHERE username=? ORDER BY id DESC", (uname,))
    user['transactions'] = [dict(row) for row in cursor.fetchall()]
    
    cursor.execute("SELECT * FROM cards WHERE username=?", (uname,))
    user['cards'] = [dict(row) for row in cursor.fetchall()]
    
    cursor.execute("SELECT * FROM goals WHERE username=?", (uname,))
    user['goals'] = [dict(row) for row in cursor.fetchall()]
    
    cursor.execute("SELECT * FROM investments WHERE username=?", (uname,))
    user['investments'] = [dict(row) for row in cursor.fetchall()]
    
    cursor.execute("SELECT * FROM notifications WHERE username=? ORDER BY id DESC", (uname,))
    user['notifications'] = [dict(row) for row in cursor.fetchall()]
    conn.close()

    user['balance'] = float(user['balance'])
    user['total_income'] = sum(float(t["amount"]) for t in user["transactions"] if t["type"] == "income")
    user['total_expense'] = sum(float(t["amount"]) for t in user["transactions"] if t["type"] == "expense")
    
    USER_CACHE[cache_key] = {"data": user, "timestamp": time.time()}
    return user

@app.post("/user/deposit")
async def deposit(req: DepositReq, request: Request, x_username: str = Header(None)):
    uname = x_username.lower()
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("UPDATE users SET balance = balance + ? WHERE username=?", (req.amount, uname))
    cursor.execute("INSERT INTO transactions (username, title, amount, type, date, icon) VALUES (?, ?, ?, ?, datetime('now'), ?)", (uname, "Пополнение", req.amount, "income", "💵"))
    conn.commit()
    conn.close()
    
    invalidate_cache(uname)
    return {"status": "SUCCESS"}

# 🔥🔥🔥 ТРАНЗАКЦИИ С ЦИФРОВОЙ ПОДПИСЬЮ
@app.post("/user/transfer")
async def transfer(req: TransferReq, request: Request, x_username: str = Header(None)):
    uname = x_username.lower()
    
    # ПРОВЕРКА ПОДПИСИ (Защита от подделки запроса)
    is_valid = TransactionSignature.verify_signature(uname, req.to_account, req.amount, req.signature)
    if not is_valid:
        log_event(uname, request.client.host, "SECURITY_BREACH", f"Invalid signature for transfer to {req.to_account}", 100)
        raise HTTPException(status_code=400, detail="Ошибка безопасности: неверная цифровая подпись транзакции.")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT balance FROM users WHERE username=?", (uname,))
    if float(dict(cursor.fetchone())["balance"]) < req.amount: raise HTTPException(status_code=400, detail="Недостаточно средств")
    
    receiver_uname = None
    if req.transfer_type == "username":
        target = req.to_account.lower()
        cursor.execute("SELECT username FROM users WHERE username=?", (target,))
        if cursor.fetchone() and target != uname: receiver_uname = target
    elif req.transfer_type == "phone":
        cursor.execute("SELECT username FROM users WHERE phone=? AND username!=?", (req.to_account, uname))
        res = cursor.fetchone()
        if res: receiver_uname = dict(res)['username']

    cursor.execute("UPDATE users SET balance = balance - ? WHERE username=?", (req.amount, uname))
    cursor.execute("INSERT INTO transactions (username, title, amount, type, date, icon) VALUES (?, ?, ?, ?, datetime('now'), ?)", (uname, f"Перевод: {req.to_account}", req.amount, "expense", "💸"))
    
    if receiver_uname:
        cursor.execute("UPDATE users SET balance = balance + ? WHERE username=?", (req.amount, receiver_uname))
        cursor.execute("INSERT INTO transactions (username, title, amount, type, date, icon) VALUES (?, ?, ?, ?, datetime('now'), ?)", (receiver_uname, f"Входящий от {uname}", req.amount, "income", "📥"))
        cursor.execute("INSERT INTO notifications (username, text) VALUES (?, ?)", (receiver_uname, f"Получен перевод ${req.amount} от {uname}"))
        invalidate_cache(receiver_uname)
        
    conn.commit()
    conn.close()
    
    invalidate_cache(uname)
    return {"status": "SUCCESS"}

@app.post("/user/invest")
async def invest(req: InvestReq, request: Request, x_username: str = Header(None)):
    uname = x_username.lower()
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT balance FROM users WHERE username=?", (uname,))
    user = cursor.fetchone()
    
    if not user or float(dict(user)["balance"]) < req.amount:
        conn.close()
        raise HTTPException(status_code=400, detail="Недостаточно средств")
        
    cursor.execute("UPDATE users SET balance = balance - ? WHERE username=?", (req.amount, uname))
    cursor.execute("SELECT id FROM investments WHERE username=? AND ticker=?", (uname, req.ticker))
    inv = cursor.fetchone()
    if inv:
        cursor.execute("UPDATE investments SET invested = invested + ? WHERE id=?", (req.amount, dict(inv)['id']))
    else:
        cursor.execute("INSERT INTO investments (username, ticker, invested) VALUES (?, ?, ?)", (uname, req.ticker, req.amount))
        
    cursor.execute("INSERT INTO transactions (username, title, amount, type, date, icon) VALUES (?, ?, ?, ?, datetime('now'), ?)", (uname, f"Покупка акций {req.ticker}", req.amount, "expense", "📈"))
    conn.commit()
    conn.close()
    
    invalidate_cache(uname)
    return {"status": "SUCCESS"}

@app.post("/user/goal")
async def add_goal(req: GoalReq, request: Request, x_username: str = Header(None)):
    uname = x_username.lower()
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM goals WHERE username=? AND name=?", (uname, req.name))
    if cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=400, detail="Цель с таким именем уже существует")
        
    cursor.execute("INSERT INTO goals (username, name, target, current) VALUES (?, ?, ?, 0.0)", (uname, req.name, req.target))
    conn.commit()
    conn.close()
    
    log_event(uname, request.client.host, "GOAL_CREATE", f"Goal: {req.name} (${req.target})", 0)
    invalidate_cache(uname)
    return {"status": "SUCCESS"}

@app.post("/user/goal/fund")
async def fund_goal(req: GoalFundReq, request: Request, x_username: str = Header(None)):
    uname = x_username.lower()
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT balance FROM users WHERE username=?", (uname,))
    user = cursor.fetchone()
    if not user or float(dict(user)["balance"]) < req.amount:
        conn.close()
        raise HTTPException(status_code=400, detail="Недостаточно средств")
        
    cursor.execute("SELECT * FROM goals WHERE username=? AND name=?", (uname, req.name))
    goal_row = cursor.fetchone()
    if not goal_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Цель не найдена")
        
    goal = dict(goal_row)
    cursor.execute("UPDATE users SET balance = balance - ? WHERE username=?", (req.amount, uname))
    new_current = float(goal['current']) + req.amount
    cursor.execute("UPDATE goals SET current = ? WHERE id=?", (new_current, goal['id']))
    cursor.execute("INSERT INTO transactions (username, title, amount, type, date, icon) VALUES (?, ?, ?, ?, datetime('now'), ?)",
                   (uname, f"В копилку: {req.name}", req.amount, "expense", "🎯"))
                   
    if new_current >= float(goal['target']):
        cursor.execute("UPDATE users SET balance = balance + ? WHERE username=?", (new_current, uname))
        cursor.execute("INSERT INTO transactions (username, title, amount, type, date, icon) VALUES (?, ?, ?, ?, datetime('now'), ?)",
                       (uname, f"Цель достигнута! Возврат: {req.name}", new_current, "income", "🎊"))
        cursor.execute("INSERT INTO notifications (username, text) VALUES (?, ?)", (uname, f"🎉 Поздравляем! Цель '{req.name}' выполнена. {new_current}$ возвращены на баланс!"))
        cursor.execute("DELETE FROM goals WHERE id=?", (goal['id'],))
        
    conn.commit()
    conn.close()
    
    log_event(uname, request.client.host, "GOAL_FUND", f"Added ${req.amount} to {req.name}", 0)
    invalidate_cache(uname)
    return {"status": "SUCCESS"}

@app.post("/user/goal/delete")
async def delete_goal(req: GoalDelReq, request: Request, x_username: str = Header(None)):
    uname = x_username.lower()
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM goals WHERE username=? AND name=?", (uname, req.name))
    goal_row = cursor.fetchone()
    if not goal_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Цель не найдена")
        
    goal = dict(goal_row)
    current = float(goal['current'])
    if current > 0:
        cursor.execute("UPDATE users SET balance = balance + ? WHERE username=?", (current, uname))
        cursor.execute("INSERT INTO transactions (username, title, amount, type, date, icon) VALUES (?, ?, ?, ?, datetime('now'), ?)",
                       (uname, f"Закрытие копилки: {req.name}", current, "income", "💵"))
                       
    cursor.execute("DELETE FROM goals WHERE id=?", (goal['id'],))
    conn.commit()
    conn.close()
    
    log_event(uname, request.client.host, "GOAL_DELETE", f"Deleted goal {req.name}, returned ${current}", 0)
    invalidate_cache(uname)
    return {"status": "SUCCESS"}

@app.post("/user/card")
async def add_card(request: Request, x_username: str = Header(None)):
    uname = x_username.lower()
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) as cnt FROM cards WHERE username=?", (uname,))
    if dict(cursor.fetchone())['cnt'] >= 3:
        conn.close()
        raise HTTPException(status_code=400, detail="Максимум 3 карты")
        
    card_id = str(uuid.uuid4().int)[:16]
    cursor.execute("SELECT COUNT(*) as cnt FROM cards WHERE username=?", (uname,))
    theme = "dark" if dict(cursor.fetchone())['cnt'] % 2 == 0 else "light"
    
    cursor.execute("INSERT INTO cards (id, username, type, theme) VALUES (?, ?, ?, ?)", (card_id, uname, "VISA Quantum", theme))
    conn.commit()
    conn.close()
    
    log_event(uname, request.client.host, "CARD_ISSUE", f"Issued new card ending in {card_id[-4:]}", 0)
    invalidate_cache(uname)
    return {"status": "SUCCESS"}

@app.post("/user/card/delete/request")
async def req_delete_card(req: CardIdReq, request: Request, x_username: str = Header(None)):
    otp = str(random.randint(1000, 9999))
    print(f"\n📟 [SMS-GATE] КОД ДЛЯ УДАЛЕНИЯ КАРТЫ: {otp}\n")
    log_event(x_username.lower(), request.client.host, "CARD_DEL_REQ", f"Requested OTP to delete card", 0)
    return {"status": "OTP_SENT"}

@app.post("/user/card/delete/confirm")
async def confirm_delete_card(req: CardDelReq, request: Request, x_username: str = Header(None)):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM cards WHERE id=? AND username=?", (req.card_id, x_username.lower()))
    conn.commit()
    conn.close()
    
    log_event(x_username.lower(), request.client.host, "CARD_DELETED", f"Card {req.card_id[-4:]} deleted", 0)
    invalidate_cache(x_username.lower())
    return {"status": "SUCCESS"}

@app.post("/logout")
async def logout(request: Request, x_username: str = Header(None)):
    if x_username:
        log_event(x_username.lower(), request.client.host, "LOGOUT", "User logged out manually", 0)
        invalidate_cache(x_username.lower())
    return {"status": "SUCCESS"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True, ssl_keyfile="key.pem", ssl_certfile="cert.pem")