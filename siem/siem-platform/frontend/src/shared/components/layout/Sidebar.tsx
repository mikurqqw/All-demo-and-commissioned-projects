import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  LayoutDashboard,
  Globe2,
  ShieldAlert,
  Terminal,
  Settings,
  LogOut,
} from "lucide-react";

export const Sidebar = () => {
  const { t } = useTranslation();

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  // УДАЛЕНЫ Rules и Assets. Оставлено только то, что работает 100%.
  const NAV_LINKS = [
    { path: "/dashboard", label: t("nav.dashboard"), icon: LayoutDashboard },
    { path: "/threat-map", label: t("nav.threat_map"), icon: Globe2 },
    { path: "/incidents", label: t("nav.incidents"), icon: ShieldAlert },
    { path: "/logs", label: t("nav.logs"), icon: Terminal },
  ];

  return (
    <aside className="w-[240px] h-screen bg-bg-surface border-r border-border-glass flex flex-col shrink-0">
      <div className="h-[70px] flex items-center px-6 border-b border-border-glass shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 border rounded-lg bg-bg-deep border-accent-blue/30 flex items-center justify-center shadow-[0_0_15px_rgba(0,212,255,0.2)]">
            <ShieldAlert className="w-5 h-5 text-accent-blue" />
          </div>
          <span className="font-bold tracking-widest text-white font-orbitron">
            SIEM<span className="text-accent-blue">CORE</span>
          </span>
        </div>
      </div>

      <nav className="flex flex-col flex-1 gap-2 p-4 overflow-y-auto custom-scrollbar">
        {NAV_LINKS.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive
                  ? "bg-accent-blue/10 text-accent-blue border border-accent-blue/20 shadow-[inset_0_0_15px_rgba(0,212,255,0.1)]"
                  : "text-text-secondary hover:text-white hover:bg-bg-deep"
              }`
            }
          >
            <link.icon className="w-5 h-5" />
            <span className="text-sm font-medium">{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 space-y-2 border-t border-border-glass shrink-0">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              isActive
                ? "bg-accent-blue/10 text-accent-blue border border-accent-blue/20"
                : "text-text-secondary hover:text-white hover:bg-bg-deep"
            }`
          }
        >
          <Settings className="w-5 h-5" />
          <span className="text-sm font-medium">{t("nav.settings")}</span>
        </NavLink>

        <button
          onClick={handleLogout}
          className="flex items-center w-full gap-3 px-4 py-3 text-left transition-all border border-transparent rounded-xl text-accent-red hover:bg-accent-red/10 hover:border-accent-red/20"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm font-medium">Log Out</span>
        </button>
      </div>
    </aside>
  );
};
