import time
import socket
import platform
import psutil
import requests

API_URL_COLLECT = "http://127.0.0.1:8000/api/alerts/collect"
API_URL_REGISTER = "http://127.0.0.1:8000/api/core/assets/register"

HOSTNAME = socket.gethostname()

def send_event(message: str, severity: str):
    """Отправка события: теперь со всеми полями для бэкенда"""
    payload = {
        "machine_name": HOSTNAME,
        "message": message,
        "severity": severity,
        "type": "System"
    }
    try:
        # Отправляем JSON и проверяем статус
        r = requests.post(API_URL_COLLECT, json=payload, timeout=3)
        if r.status_code != 200:
            print(f"[!] Server returned error: {r.status_code} {r.text}")
    except Exception as e:
        print(f"[!] Connection error: {e}")

def register_agent():
    """Регистрация ассета"""
    try:
        ip = socket.gethostbyname(HOSTNAME)
        os_info = f"{platform.system()} {platform.release()}"
        payload = {"name": HOSTNAME, "ip": ip, "os": os_info}
        requests.post(API_URL_REGISTER, json=payload, timeout=5)
        print(f"[+] Agent {HOSTNAME} registered.")
    except:
        print("[!] Registration failed (Backend might be starting up).")

# СТАРТ
register_agent()
print("[*] Monitoring started...")

while True:
    try:
        cpu = psutil.cpu_percent(interval=1)
        if cpu > 85:
            send_event(f"High CPU load: {cpu}%", "CRITICAL")
        elif cpu > 60:
            send_event(f"Elevated CPU load: {cpu}%", "WARNING")

        ram = psutil.virtual_memory().percent
        if ram > 80:
            send_event(f"High RAM usage: {ram}%", "WARNING")

        # Каждые 30 секунд шлем статус "Жив"
        if int(time.time()) % 30 == 0:
            send_event(f"Heartbeat: System OK (CPU: {cpu}%, RAM: {ram}%)", "INFO")

        time.sleep(2)
    except KeyboardInterrupt:
        break
    except Exception as e:
        time.sleep(5)