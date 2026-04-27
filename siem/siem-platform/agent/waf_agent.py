import requests
import random

SIEM_URL = "http://127.0.0.1:8000/api/alerts/waf-collect"
SITE_ID = 1 

# Генерируем случайный IP хакера для этой сессии агента
HACKER_IP = f"{random.randint(11, 192)}.{random.randint(1, 255)}.{random.randint(1, 255)}.{random.randint(1, 255)}"

print("=========================================")
print("🛡️  WAF Protection Agent STARTED")
print(f"🕵️  Your Assigned Attacker IP: {HACKER_IP}")
print("=========================================")

while True:
    payload = input(f"[{HACKER_IP}] Enter payload: ")
    if payload.lower() == 'exit': break
    if not payload: continue

    try:
        response = requests.post(SIEM_URL, params={"site_id": SITE_ID, "payload": payload, "ip": HACKER_IP})
        result = response.json()
        
        if result.get("status") == "dropped":
            print(f"🚫 [FIREWALL DROP] Connection refused. Your IP {HACKER_IP} is permanently banned!\n")
        elif result.get("status") == "blocked":
            print(f"❌ [WAF BLOCKED] Attack '{result.get('attack')}' detected! You are now BANNED.\n")
        else:
            print("✅ [ALLOWED] Clean traffic.\n")
            
    except Exception as e:
        print("⚠️ SIEM Core offline.\n")