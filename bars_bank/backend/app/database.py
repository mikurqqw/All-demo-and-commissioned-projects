import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_FILE = os.path.join(BASE_DIR, "bars_bank.db")

def get_db():
    # timeout=20.0 заставит SQLite подождать, если база занята, а не выкидывать ошибку
    conn = sqlite3.connect(DB_FILE, check_same_thread=False, timeout=20.0)
    conn.row_factory = sqlite3.Row
    
    # 🔥 Включаем WAL-режим. Это разрешает параллельное чтение и запись!
    # Ошибка "database is locked" больше не появится.
    conn.execute('pragma journal_mode=wal')
    
    return conn