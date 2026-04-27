import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  EN: {
    translation: {
      search: "Search logs, alerts, assets...",
      local_time: "LOCAL",
      notifications: "Notifications",
      mark_read: "Mark all read",
      director: "Director",
      logs: {
        placeholder: "Grep logs (e.g. CPU, RAM, 192.168...)",
        live_on: "LIVE TAIL: ON",
        paused: "PAUSED",
        export: "Export TXT",
        awaiting: "Awaiting data stream from SIEM core...",
      },
      nav: {
        dashboard: "Dashboard",
        threat_map: "Threat Map",
        incidents: "Incidents",
        logs: "Log Explorer",
        rules: "Rule Builder",
        assets: "Assets",
        settings: "Settings",
      },
    },
  },
  RU: {
    translation: {
      search: "Поиск логов, инцидентов, активов...",
      local_time: "МЕСТНОЕ",
      notifications: "Уведомления",
      mark_read: "Прочитать все",
      director: "Директор",
      logs: {
        placeholder: "Фильтр логов (напр. CPU, RAM...)",
        live_on: "ЭФИР: ВКЛ",
        paused: "ПАУЗА",
        export: "Скачать TXT",
        awaiting: "Ожидание потока данных от ядра SIEM...",
      },
      nav: {
        dashboard: "Дашборд",
        threat_map: "Карта Угроз",
        incidents: "Инциденты",
        logs: "Логи системы",
        rules: "Правила",
        assets: "Активы",
        settings: "Настройки",
      },
    },
  },
  KZ: {
    translation: {
      search: "Логтарды, ескертулерді іздеу...",
      local_time: "ЖЕРГІЛІКТІ",
      notifications: "Хабарламалар",
      mark_read: "Барлығын оқылды ету",
      director: "Директор",
      logs: {
        placeholder: "Логтарды сүзу (мыс. CPU, RAM...)",
        live_on: "ТІКЕЛЕЙ ЭФИР",
        paused: "ҮЗІЛІС",
        export: "TXT жүктеу",
        awaiting: "SIEM ядросынан деректер ағынын күтуде...",
      },
      nav: {
        dashboard: "Басқару тақтасы",
        threat_map: "Қауіп картасы",
        incidents: "Оқиғалар",
        logs: "Жүйелік логтар",
        rules: "Ережелер",
        assets: "Активтер",
        settings: "Баптаулар",
      },
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: "EN",
  fallbackLng: "EN",
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
