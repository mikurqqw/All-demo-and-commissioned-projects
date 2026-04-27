import React from "react";
import {
  Home,
  LayoutDashboard,
  Target,
  Calendar,
  Settings,
  LogOut,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate, useLocation } from "react-router-dom"; // Добавили роутинг

const Sidebar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Функция для подсветки активной иконки
  const getIconStyle = (path) => ({
    cursor: "pointer",
    color: location.pathname === path ? "white" : "rgba(255,255,255,0.5)",
    transition: "var(--transition)",
  });

  return (
    <div
      style={{
        width: "80px",
        backgroundColor: "var(--primary-accent)",
        borderRadius: "var(--border-radius)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "30px 0",
        gap: "30px",
        boxShadow: "var(--card-shadow)",
        height: "calc(100vh - 40px)",
        position: "fixed",
        left: "20px",
        top: "20px",
        zIndex: 100,
      }}
    >
      {/* Главная */}
      <div onClick={() => navigate("/")} style={getIconStyle("/")}>
        <Home size={24} />
      </div>

      {/* Остальные ссылки */}
      <div style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
        <LayoutDashboard
          size={24}
          style={getIconStyle("/stats")}
          onClick={() => navigate("/stats")}
        />
        <Target
          size={24}
          style={getIconStyle("/goals")}
          onClick={() => navigate("/goals")}
        />
        <Calendar
          size={24}
          style={getIconStyle("/calendar")}
          onClick={() => navigate("/calendar")}
        />
        <Settings
          size={24}
          style={getIconStyle("/settings")}
          onClick={() => navigate("/settings")}
        />
      </div>

      {/* Выход */}
      <div
        onClick={logout}
        style={{
          color: "rgba(255,255,255,0.5)",
          marginTop: "auto",
          cursor: "pointer",
          transition: "var(--transition)",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "white")}
        onMouseLeave={(e) =>
          (e.currentTarget.style.color = "rgba(255,255,255,0.5)")
        }
      >
        <LogOut size={24} />
      </div>
    </div>
  );
};

export default Sidebar;
