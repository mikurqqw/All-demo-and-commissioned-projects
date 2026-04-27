import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Импорт страниц
import AuthPage from "./pages/user/auth/AuthPage";
import UserDashboard from "./pages/user/UserDashboard";
import StaffLoginPage from "./pages/admin/StaffLoginPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import DirectorDashboard from "./pages/admin/DirectorDashboard"; // Теперь импортируем готовую панель

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#f0fdfa] font-sans text-gray-800 transition-colors duration-300">
        <Routes>
          {/* Публичные и пользовательские роуты */}
          <Route path="/" element={<AuthPage />} />
          <Route path="/user/dashboard" element={<UserDashboard />} />

          {/* Роуты для персонала */}
          <Route path="/staff" element={<StaffLoginPage />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/director/dashboard" element={<DirectorDashboard />} />

          {/* Редирект по умолчанию (можно добавить страницу 404) */}
          <Route path="*" element={<AuthPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
