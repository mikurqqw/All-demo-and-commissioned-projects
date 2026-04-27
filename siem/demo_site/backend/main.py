from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
import httpx
import uvicorn

app = FastAPI(title=" Demo Shop (Protected)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5174", "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SIEM_BASE_URL = "http://127.0.0.1:8000/api/alerts"
# ВАЖНО: ID этого сайта в твоей базе SIEM. По умолчанию 1.
SITE_ID = 1 

async def verify_payload_with_siem(payload: str, ip: str):
    """Спрашивает у SIEM: это безопасно? Если нет - SIEM сам забанит IP."""
    async with httpx.AsyncClient() as client:
        try:
            res = await client.post(
                f"{SIEM_BASE_URL}/waf-collect", 
                params={"site_id": SITE_ID, "payload": payload, "ip": ip}
            )
            data = res.json()
            if data.get("status") == "blocked":
                return False, data.get("attack")
            return True, None
        except Exception as e:
            print(f"❌ [SIEM] Ошибка связи: {e}")
            return True, None # Если SIEM упал, пропускаем (Fail-open)

@app.post("/api/login")
async def login(data: dict, request: Request):
    email = data.get("email", "")
    password = data.get("password", "")
    ip = request.client.host
    
    # 1. ПРОВЕРКА НА ТЕКУЩИЙ БАН
    async with httpx.AsyncClient() as client:
        try:
            check_res = await client.get(f"{SIEM_BASE_URL}/check-ip", params={"ip": ip})
            if check_res.ok and check_res.json().get("banned"):
                reason = check_res.json().get('reason')
                raise HTTPException(status_code=403, detail=f"Доступ заблокирован SIEM. Причина: {reason}")
        except HTTPException as he:
            raise he
        except Exception:
            pass

    # 2. ПРОВЕРКА ВВОДА ЧЕРЕЗ WAF (Отправляем email в SIEM)
    is_safe, attack_type = await verify_payload_with_siem(email, ip)
    if not is_safe:
        raise HTTPException(status_code=400, detail="Обнаружен вредоносный код! IP заблокирован.")

    # 3. ОБЫЧНЫЙ ЛОГИН
    if email == "admin@test.kz" and password == "admin123":
        return {"status": "success", "user": email}
    
    raise HTTPException(status_code=401, detail="Неверный логин или пароль")

@app.get("/api/products")
async def get_products(search: str = "", request: Request = None):
    ip = request.client.host if request else "127.0.0.1"
    
    # Проверка поиска через WAF
    if search:
        is_safe, attack_type = await verify_payload_with_siem(search, ip)
        if not is_safe:
            raise HTTPException(status_code=400, detail="Обнаружен вредоносный код в поиске! IP заблокирован.")
    
    return [
        {"id": 1, "name": "Cyber Hoodie", "price": "45 000 ₸"},
        {"id": 2, "name": "Tech Jacket", "price": "85 000 ₸"}
    ]

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8001)