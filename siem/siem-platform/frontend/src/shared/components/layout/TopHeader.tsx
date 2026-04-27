import { useState, useEffect } from "react";
import { Search, Bell, User } from "lucide-react";
import { useTranslation } from "react-i18next";

export const TopHeader = () => {
  const { t, i18n } = useTranslation();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const [showNotifications, setShowNotifications] = useState(false);
  const [alerts] = useState([
    { id: 1, text: "System Boot Initialized", time: "Just now" },
  ]);

  return (
    <header className="h-[60px] w-full bg-bg-glass backdrop-blur-md border-b border-border-glass flex items-center justify-between px-6 z-10 sticky top-0">
      <div className="flex items-center w-1/3 gap-4">
        <div className="relative w-full max-w-md group">
          <Search className="absolute w-4 h-4 transition-colors -translate-y-1/2 left-3 top-1/2 text-text-secondary group-focus-within:text-accent-blue" />
          <input
            type="text"
            placeholder={t("search")}
            className="w-full bg-bg-surface border border-border-glass rounded-lg py-1.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-accent-blue focus:shadow-[0_0_10px_rgba(0,212,255,0.2)] transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="font-mono text-sm tracking-wider text-text-secondary tabular-nums">
          {t("local_time")}{" "}
          <span className="ml-1 text-white">{time.toLocaleTimeString()}</span>
        </div>

        {/* РАБОЧИЙ ПЕРЕКЛЮЧАТЕЛЬ ЯЗЫКОВ */}
        <div className="flex p-1 border rounded-lg bg-bg-surface border-border-glass">
          {["RU", "KZ", "EN"].map((l) => (
            <button
              key={l}
              onClick={() => i18n.changeLanguage(l)}
              className={`px-2.5 py-1 text-xs font-bold rounded transition-all ${
                i18n.language === l
                  ? "bg-accent-blue text-bg-deep shadow-[0_0_10px_rgba(0,212,255,0.3)]"
                  : "text-text-secondary hover:text-white"
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-1 transition-colors text-text-secondary hover:text-text-primary"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute -top-0 -right-0 w-2.5 h-2.5 bg-accent-red rounded-full animate-pulse shadow-[0_0_8px_var(--accent-red)]"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-3 w-72 bg-bg-surface border border-border-glass rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] overflow-hidden z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border-glass bg-bg-deep/50">
                <span className="text-xs font-bold uppercase text-text-secondary">
                  {t("notifications")}
                </span>
                <span className="text-[10px] text-accent-blue cursor-pointer hover:underline">
                  {t("mark_read")}
                </span>
              </div>
              <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="px-4 py-3 transition-colors border-b cursor-pointer border-border-glass/50 hover:bg-bg-deep group"
                  >
                    <p className="text-sm transition-colors text-text-primary group-hover:text-accent-blue">
                      {alert.text}
                    </p>
                    <p className="mt-1 text-xs text-text-secondary">
                      {alert.time}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 pl-6 border-l cursor-pointer border-border-glass group">
          <div className="flex items-center justify-center w-8 h-8 transition-colors border rounded-full bg-bg-surface border-accent-blue/50 group-hover:border-accent-blue">
            <User className="w-4 h-4 text-accent-blue" />
          </div>
          <div className="flex flex-col text-xs">
            <span className="font-bold transition-colors text-text-primary group-hover:text-accent-blue">
              Admin
            </span>
            <span className="text-text-secondary uppercase text-[9px] tracking-wider mt-0.5">
              {t("director")}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
