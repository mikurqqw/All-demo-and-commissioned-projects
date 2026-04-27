🛡️ SIEM CORE: Intellectual Security Platform

SIEM CORE — это интеллектуальная система управления информационной безопасностью и событиями (Security Information and Event Management). Платформа предназначена для непрерывного мониторинга инфраструктуры, автоматического отражения веб-атак (через встроенный WAF), анализа инцидентов с помощью локального ИИ и визуализации угроз на интерактивной 3D-карте.
🌟 Ключевой функционал

    🌍 3D Threat Map (Радар Угроз): Интерактивный глобус, отображающий источники атак в реальном времени с привязкой к защищаемому узлу (Алматы).

    🛡️ Active WAF (Web Application Firewall): Автоматическое распознавание L7-атак (SQLi, XSS, Path Traversal) и автоматический бан IP-адресов злоумышленников.

    🤖 AI SOC Assistant: Интеграция с локальной нейросетью (Qwen 2.5) для потокового анализа логов и выдачи рекомендаций по безопасности.

    📊 Live Dashboard: Мониторинг загрузки серверов (CPU, RAM, Disk) и активности угроз (графики 24h) в реальном времени через WebSockets.

    🔐 Аудит и Контроль Доступа: Строгое логирование всех действий операторов и история авторизаций.

    🌐 Управление Активами: Удобный интерфейс для добавления новых веб-сервисов и удаленных агентов под защиту SIEM.

🛠️ Стек технологий

Backend (Ядро SIEM):

    Язык: Python 3.10+

    Фреймворк: FastAPI (Асинхронный API)

    База данных: SQLite + SQLAlchemy (ORM)

    Real-time: WebSockets (Мгновенная передача алертов)

Frontend (Интерфейс Аналитика):

    Фреймворк: React 18 + TypeScript + Vite

    Стилизация: Tailwind CSS

    Визуализация: Recharts, React-Globe.gl

AI Engine:

    Провайдер: Ollama (Локальный запуск)

    Модель: Qwen 2.5 (0.5b / 1.5b)

🚀 Руководство по развертыванию (С нуля)

Инструкция предназначена для полного запуска проекта на новом компьютере. Каждый компонент требует своего окна терминала (PowerShell).
Шаг 1: Установка базовых программ

Убедитесь, что у вас установлены:

    Node.js (v18+): Скачать (Обязательно оставьте галочку "Add to PATH").

    Python (v3.10+): Скачать (ОЧЕНЬ ВАЖНО: на первом экране установщика поставьте галочку "Add Python to PATH").

    Ollama: Скачать (Для локального ИИ).

Шаг 2: Запуск ИИ-ассистента

Откройте первый терминал и запустите скачивание/запуск модели Qwen:
PowerShell

ollama run qwen2.5:0.5b

(Оставьте этот терминал открытым, модель будет работать в фоне).
Шаг 3: Настройка Backend (Ядро SIEM)

Откройте второй терминал, перейдите в папку backend (основного проекта) и выполните команды по порядку:

    Создайте виртуальное окружение:

PowerShell

python -m venv .venv

    Разрешите запуск скриптов (если будет ошибка прав):

PowerShell

Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

    Установите ВСЕ зависимости одной командой:

PowerShell

.\.venv\Scripts\python.exe -m pip install fastapi uvicorn[standard] sqlalchemy aiosqlite pydantic[email] pydantic-settings python-jose[cryptography] passlib[bcrypt] python-multipart psutil websockets httpx email-validator watchfiles

    Инициализируйте БД и админа (если есть скрипт):

PowerShell

.\.venv\Scripts\python.exe force_admin.py

    Запустите Ядро SIEM:

PowerShell

.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

✅ Бэкенд работает на порту 8000.
Шаг 4: Настройка Frontend (Интерфейс SIEM)

Откройте третий терминал, перейдите в папку frontend:

    Установите пакеты Node.js:

PowerShell

npm install

    Запустите панель управления:

PowerShell

npm run dev

✅ SIEM доступен в браузере по адресу: http://localhost:5173
Шаг 5: Запуск Тестового магазина (Мишень)

Тестовый магазин состоит из своего бэкенда и фронтенда. Он нужен для проверки WAF.

5.1. Запуск Backend Тестового магазина:
Откройте четвертый терминал, перейдите в demo_site/backend:

    Создайте окружение:

PowerShell

python -m venv .venv

    Установите зависимости магазина одной командой:

PowerShell

.\.venv\Scripts\python.exe -m pip install fastapi uvicorn[standard] httpx requests python-multipart jinja2 pydantic

    Запустите бэкенд магазина СТРОГО на порту 8001:

PowerShell

.\.venv\Scripts\python.exe -m uvicorn main:app --host 0.0.0.0 --port 8001 --reload

5.2. Запуск Frontend Тестового магазина:
Откройте пятый терминал, перейдите в demo_site/frontend:
PowerShell

npm install
npm run dev

✅ Тестовый магазин запущен (обычно на http://localhost:5174).
Шаг 6: Запуск Агентов (Сенсор и WAF Агент)

Агенты собирают метрики системы и перехватывают трафик для отправки в SIEM.

Откройте шестой терминал, перейдите в папку agent:

    Установите зависимости глобально или в свое виртуальное окружение:

PowerShell

pip install psutil requests

    Запустите Сенсор (отправляет данные о CPU/RAM на хосте):

PowerShell

python sensor.py

    Запустите WAF Агент (если он вынесен в отдельный скрипт):

PowerShell

python waf_agent.py

✅ Агенты зарегистрируются в Ядре и логи появятся на Дашборде.
🔑 Авторизация в системе

Откройте в браузере http://localhost:5173. Используйте системные учетные данные:

    Email: admin@siem.local

    Password: admin123

🎯 Сценарии тестирования WAF

Вы можете проверить работу защитных механизмов, атакуя Тестовый магазин. Все инциденты моментально отразятся на 3D-карте и в панели алертов SIEM.

1. Легитимный трафик (Пропускается):
Вводите в поиске или форме авторизации обычный текст:

    iphone 15 pro

    user123@gmail.com

2. Тестирование атак (Блокируется WAF):
При вводе этих payload-ов, WAF тестового сайта распознает угрозу, заблокирует запрос и отправит CRITICAL алерт в Ядро SIEM.

    SQL Injection (Попытка обхода авторизации или БД):

        ' OR 1=1 --

        admin' #

        UNION SELECT username, password FROM users

    XSS / Cross-Site Scripting (Внедрение JS):

        <script>alert('Hacked')</script>

        <img src="x" onerror="alert(1)">

    Path Traversal (Попытка чтения системных файлов):

        ../../../etc/passwd

        ..\..\..\windows\system32\config