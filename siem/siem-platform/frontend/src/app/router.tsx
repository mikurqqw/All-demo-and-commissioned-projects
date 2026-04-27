import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";

// Импорт Лэйаута
import { AppShell } from "@/shared/components/layout/AppShell";

// Импорт страниц
import { Login } from "@/pages/Login";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import { ThreatMapPage } from "@/features/threat-map/pages/ThreatMapPage";
import { IncidentsPage } from "@/features/incidents/pages/IncidentsPage";
import { LogExplorerPage } from "@/features/logs/pages/LogExplorerPage";
// ИМПОРТЫ RULES И ASSETS УДАЛЕНЫ
import { SettingsPage } from "@/features/settings/pages/SettingsPage";

const ProtectedRoute = () => {
  const token = localStorage.getItem("token");
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login onLogin={() => (window.location.href = "/dashboard")} />,
  },
  {
    path: "/",
    element: <AppShell />,
    children: [
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/", element: <Navigate to="/dashboard" replace /> },
          { path: "dashboard", element: <DashboardPage /> },
          { path: "threat-map", element: <ThreatMapPage /> },
          { path: "incidents", element: <IncidentsPage /> },
          { path: "logs", element: <LogExplorerPage /> },
          { path: "settings", element: <SettingsPage /> },
          // ПУТИ RULES И ASSETS УДАЛЕНЫ
        ],
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/login" replace />,
  },
]);
