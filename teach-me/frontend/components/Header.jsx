import React, { useContext } from "react";
import { ThemeContext } from "../contexts/ThemeContext";
import { useTranslation } from "../contexts/LanguageContext";

const Header = () => {
  const { isDark, toggleTheme } = useContext(ThemeContext);
  const { lang, setLang } = useTranslation();

  return (
    <header
      className="navbar navbar-expand-lg p-3 mb-4 shadow-sm"
      style={{
        background: "var(--bg-card)",
        borderBottom: "1px solid rgba(0,0,0,0.05)",
      }}
    >
      <div className="container-fluid d-flex justify-content-between">
        <div className="fw-medium text-secondary">Dashboard / Overview</div>

        <div className="d-flex align-items-center gap-3">
          {/* Language Toggle */}
          <select
            className="form-select form-select-sm"
            style={{ width: "70px", borderRadius: "8px" }}
            value={lang}
            onChange={(e) => setLang(e.target.value)}
          >
            <option value="ru">RU</option>
            <option value="kk">KZ</option>
            <option value="en">EN</option>
          </select>

          {/* Theme Toggle */}
          <button
            className="btn btn-sm btn-light border-0"
            onClick={toggleTheme}
            style={{ borderRadius: "10px", width: "40px", height: "40px" }}
          >
            {isDark ? (
              <i className="bi bi-sun-fill text-warning"></i>
            ) : (
              <i className="bi bi-moon-stars-fill text-primary"></i>
            )}
          </button>

          <div
            className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center"
            style={{ width: "40px", height: "40px", cursor: "pointer" }}
          >
            <i className="bi bi-person"></i>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
