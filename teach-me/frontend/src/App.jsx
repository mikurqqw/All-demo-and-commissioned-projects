import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Контексты - путь через /app/
import { ThemeProvider } from "./app/contexts/ThemeContext";
import { LanguageProvider } from "./app/contexts/LanguageContext";
import { AuthProvider } from "./app/contexts/AuthContext";

// Компоненты - путь через /app/
import Sidebar from "./app/components/Sidebar";
import Header from "./app/components/Header";

// Страницы - путь через /app/
import HomePage from "./app/pages/HomePage";
import AuthPage from "./app/pages/AuthPage";

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <Router>
            <div
              className="d-flex"
              style={{ minHeight: "100vh", width: "100%" }}
            >
              {/* Боковое меню */}
              <Sidebar />

              <div
                className="flex-grow-1 d-flex flex-column"
                style={{ backgroundColor: "var(--bg-main)" }}
              >
                {/* Верхняя панель */}
                <Header />

                {/* Основной контент */}
                <main className="flex-grow-1 p-3">
                  <Routes>
                    {/* Главная */}
                    <Route path="/" element={<HomePage />} />

                    {/* Авторизация */}
                    <Route path="/auth" element={<AuthPage />} />
                  </Routes>
                </main>
              </div>
            </div>
          </Router>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
