# Smart City Backend

## Структура

```
backend/
├── main.py                        # Точка входа, CORS, подключение роутеров
├── routers/
│   ├── transport.py               # GET /api/transport/current, /history, /hotspots
│   ├── ecology.py                 # GET /api/ecology/current, /zones, /history
│   ├── safety.py                  # GET /api/safety/current, /incidents
│   ├── utilities.py               # GET /api/utilities/current, /power, /water, /heating
│   └── ai_analysis.py             # POST /api/ai/analyze  ← главный endpoint
├── services/
│   ├── llama_service.py           # Работа с Ollama (self-hosted ИИ)
│   └── anomaly_detector.py        # Быстрые алерты по правилам (без ИИ)
└── mock_data/
    └── generators.py              # Генераторы демо-данных
```

## Запуск

```bash
pip install -r requirements.txt

# В одном терминале — Ollama:
ollama pull qwen2.5:14b
ollama serve

# В другом — Backend:
uvicorn main:app --reload --port 8000
```

Документация API: **http://localhost:8000/docs**

---

## Все endpoints (для фронтенда)

### Транспорт
| Метод | URL | Что возвращает |
|-------|-----|----------------|
| GET | `/api/transport/current` | Трафик, пробки, скорость, автобусы |
| GET | `/api/transport/history?hours=24` | История для графиков |
| GET | `/api/transport/hotspots` | Координаты пробок для карты |

### Экология
| Метод | URL | Что возвращает |
|-------|-----|----------------|
| GET | `/api/ecology/current` | AQI, PM2.5, CO2, шум, температура |
| GET | `/api/ecology/zones` | AQI по районам (тепловая карта) |
| GET | `/api/ecology/history?hours=24` | История |
      
### Безопасность
| Метод | URL | Что возвращает |
|-------|-----|----------------|
| GET | `/api/safety/current` | Инциденты, камеры, время реагирования |
| GET | `/api/safety/incidents?limit=10` | Список активных инцидентов |

### ЖКХ
| Метод | URL | Что возвращает |
|-------|-----|----------------|
| GET | `/api/utilities/current` | Всё: электро, вода, тепло, дороги |
| GET | `/api/utilities/power` | Только электроснабжение |
| GET | `/api/utilities/water` | Только водоснабжение |
| GET | `/api/utilities/heating` | Только теплоснабжение |

### ИИ Анализ
| Метод | URL | Что делает |
|-------|-----|------------|
| POST | `/api/ai/analyze` | **Главный** — анализ всех данных города |
| GET | `/api/ai/quick-check` | Быстрые алерты без ИИ (для частого поллинга) |
| GET | `/api/ai/thresholds` | Пороги для цветовой индикации |
| GET | `/api/ai/health` | Статус Ollama |
| GET | `/api/ai/demo-data` | Структура данных для теста /analyze |

---

## Пример — как вызывать из JS

```javascript
// 1. Получить данные по всем системам
const [transport, ecology, safety, utilities] = await Promise.all([
  fetch('/api/transport/current').then(r => r.json()),
  fetch('/api/ecology/current').then(r => r.json()),
  fetch('/api/safety/current').then(r => r.json()),
  fetch('/api/utilities/current').then(r => r.json()),
]);

// 2. Отправить на ИИ-анализ
const analysis = await fetch('/api/ai/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ transport, ecology, safety, utilities, period_minutes: 60 }),
}).then(r => r.json());

// 3. Использовать результат
console.log(analysis.status);          // "ВНИМАНИЕ"
console.log(analysis.summary);         // "Трафик перегружен..."
console.log(analysis.alerts);          // [{severity, category, message}, ...]
console.log(analysis.recommendations); // [{priority, action, responsible}, ...]
console.log(analysis.priority_action); // "Перенаправить трафик с пр. Абая"
console.log(analysis.scores);          // {transport: "warning", ecology: "normal", ...}
```

## Быстрый поллинг (без ИИ, мгновенно)

```javascript
// Вызывай каждые 15-30 секунд для индикации статуса
setInterval(async () => {
  const check = await fetch('/api/ai/quick-check').then(r => r.json());
  updateStatusBadges(check.scores);  // {transport, ecology, safety, utilities}
  showAlerts(check.alerts);
}, 15000);
```
