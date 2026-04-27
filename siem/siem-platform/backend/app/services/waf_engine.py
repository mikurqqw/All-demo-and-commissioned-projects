import re

# Список сигнатур (паттернов) атак
WAF_SIGNATURES = {
    "SQL Injection": [
        r"'.*--",                  # Комментарии SQL
        r"OR\s+1\s*=\s*1",         # Классический обход
        r"UNION\s+SELECT",         # Попытка выгрузки данных
        r"DROP\s+TABLE",          # Попытка удаления
    ],
    "XSS (Cross-Site Scripting)": [
        r"<script.*?>",            # Теги скрипта
        r"javascript:",            # Протокол js в ссылках
        r"onerror\s*=",            # Обработчик ошибок
        r"alert\(.*?\)",           # Вызов алертов
    ],
    "Path Traversal": [
        r"\.\./",                  # Выход из папки (Unix)
        r"\.\.\\",                 # Выход из папки (Windows)
        r"/etc/passwd",           # Чтение конфигов Linux
        r"win\.ini",               # Чтение конфигов Windows
    ]
}

def analyze_payload(payload: str):
    """
    Проверяет строку на наличие известных атак.
    Возвращает тип_атаки или None
    """
    for attack_type, patterns in WAF_SIGNATURES.items():
        for pattern in patterns:
            if re.search(pattern, payload, re.IGNORECASE):
                return attack_type
    return None