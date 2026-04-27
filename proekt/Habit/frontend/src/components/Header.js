import React from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext"; // Импортируем AuthContext
import { Moon, Sun, Globe } from "lucide-react";

const Header = () => {
  const { language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth(); // Достаем пользователя

  // Если имя не указано, выводим телефон
  const displayName = user?.username ? user.username : user?.phone || "Гость";

  // Локализация приветствия "Здравствуйте"
  const greetings = { ru: "Здравствуйте", en: "Hello", kk: "Сәлеметсіз бе" };
  const subtitles = {
    ru: "Твоя сводка на сегодня",
    en: "Your summary for today",
    kk: "Бүгінгі сіздің түйіндемеңіз",
  };

  return (
    <div className="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2
          style={{ fontWeight: "bold", margin: 0, color: "var(--text-main)" }}
        >
          {greetings[language]}, {displayName}!
        </h2>
        <span style={{ color: "var(--text-muted)", fontSize: "14px" }}>
          {subtitles[language]}
        </span>
      </div>

      <div className="d-flex align-items-center gap-3">
        <div
          className="d-flex align-items-center custom-card"
          style={{ padding: "8px 16px", borderRadius: "12px" }}
        >
          <Globe
            size={18}
            className="me-2"
            style={{ color: "var(--primary-accent)" }}
          />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{
              border: "none",
              background: "transparent",
              color: "var(--text-main)",
              outline: "none",
            }}
          >
            <option value="ru">RU</option>
            <option value="en">EN</option>
            <option value="kk">KK</option>
          </select>
        </div>

        <button
          onClick={toggleTheme}
          className="custom-card d-flex align-items-center justify-content-center"
          style={{ padding: "10px", borderRadius: "12px", cursor: "pointer" }}
        >
          {theme === "light" ? (
            <Moon size={20} color="var(--primary-accent)" />
          ) : (
            <Sun size={20} color="#FFD700" />
          )}
        </button>
      </div>
    </div>
  );
};

export default Header;
