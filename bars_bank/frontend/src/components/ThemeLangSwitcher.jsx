import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Moon, Sun, Globe } from "lucide-react";

export default function ThemeLangSwitcher() {
  const { i18n } = useTranslation();
  const [isDark, setIsDark] = useState(false);

  // При загрузке проверяем, была ли сохранена темная тема
  useEffect(() => {
    if (
      localStorage.theme === "dark" ||
      (!("theme" in localStorage) &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
    ) {
      setIsDark(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove("dark");
      localStorage.theme = "light";
      setIsDark(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.theme = "dark";
      setIsDark(true);
    }
  };

  const changeLanguage = (e) => {
    i18n.changeLanguage(e.target.value);
  };

  return (
    <div className="absolute top-4 right-4 flex items-center gap-4 z-50">
      {/* Селектор языка */}
      <div className="flex items-center bg-white/50 backdrop-blur-md px-3 py-1.5 rounded-full shadow-sm border border-gray-200 dark:bg-gray-800/50 dark:border-gray-700">
        <Globe size={16} className="text-gray-600 dark:text-gray-300 mr-2" />
        <select
          onChange={changeLanguage}
          value={i18n.language}
          className="bg-transparent text-sm font-medium text-gray-700 dark:text-gray-200 outline-none cursor-pointer"
        >
          <option value="ru">Русский</option>
          <option value="kz">Қазақша</option>
          <option value="en">English</option>
        </select>
      </div>

      {/* Кнопка темы */}
      <button
        onClick={toggleTheme}
        className="p-2 bg-white/50 backdrop-blur-md rounded-full shadow-sm border border-gray-200 hover:bg-white transition-colors dark:bg-gray-800/50 dark:border-gray-700 dark:hover:bg-gray-800"
      >
        {isDark ? (
          <Sun size={18} className="text-yellow-400" />
        ) : (
          <Moon size={18} className="text-gray-600" />
        )}
      </button>
    </div>
  );
}
