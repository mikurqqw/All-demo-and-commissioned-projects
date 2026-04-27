import mysql.connector
from app.database import DB_CONFIG

try:
    conn = mysql.connector.connect(**DB_CONFIG)
    cursor = conn.cursor()
    
    # Полностью очищаем таблицу забаненных IP и аккаунтов
    cursor.execute("DELETE FROM attackers_ips;")
    cursor.execute("DELETE FROM failed_attempts;")
    
    conn.commit()
    conn.close()
    print("✅ Черный список очищен! Сервер разблокирован. Можешь заходить.")
except Exception as e:
    print(f"❌ Ошибка: {e}")