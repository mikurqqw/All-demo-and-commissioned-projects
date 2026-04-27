import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/custom.css";
import { ThemeProvider, useTheme } from "./contexts/ThemeContext";
import { I18nProvider } from "./contexts/I18nContext";
import DanteNavbar from "./components/Navbar";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Booking from "./pages/Booking";
import Profile from "./pages/Profile";

const AppContent = () => {
  const { darkMode } = useTheme();

  return (
    <div
      // Плавный переход цвета фона
      style={{ transition: "all 0.3s ease" }}
      className={`min-vh-100 ${darkMode ? "bg-dark text-white" : "bg-light text-dark"}`}
    >
      <Router>
        <DanteNavbar />
        <main className="container mt-4">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/booking" element={<Booking />} />
            <Route path="/profile" element={<Profile />} />
            <Route
              path="*"
              element={
                <div className="text-center py-5">
                  <h1>404</h1>
                  <p>Страница не найдена / Бет табылмады</p>
                </div>
              }
            />
          </Routes>
        </main>
      </Router>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <AppContent />
      </I18nProvider>
    </ThemeProvider>
  );
}

export default App;
