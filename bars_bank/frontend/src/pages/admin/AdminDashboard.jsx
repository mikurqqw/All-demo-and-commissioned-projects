import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Shield,
  LogOut,
  Users,
  Activity,
  Server,
  Ban,
  AlertTriangle,
  X,
} from "lucide-react";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const username = localStorage.getItem("username");

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);

  const [showBanModal, setShowBanModal] = useState(false);
  const [banTarget, setBanTarget] = useState({ type: "", value: "" });
  const [banReason, setBanReason] = useState("");

  const fetchData = async () => {
    if (username !== "admin") return;
    try {
      const headers = { "x-username": username };
      const [sRes, uRes, lRes] = await Promise.all([
        axios.get("http://127.0.0.1:8000/admin/stats", { headers }),
        axios.get("http://127.0.0.1:8000/admin/users", { headers }),
        axios.get("http://127.0.0.1:8000/admin/logs", { headers }),
      ]);
      setStats(sRes.data);
      setUsers(uRes.data);
      setLogs(lRes.data.slice(0, 30));
    } catch (e) {
      console.error("Ошибка загрузки данных админки", e);
    }
  };

  useEffect(() => {
    if (username !== "admin") {
      navigate("/staff");
      return;
    }
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [username, navigate]);

  const handleLogout = async () => {
    try {
      await axios.post(
        "http://127.0.0.1:8000/logout",
        {},
        { headers: { "x-username": username } },
      );
    } catch (e) {}
    localStorage.clear();
    navigate("/staff");
  };

  const openBanModal = (type, value) => {
    setBanTarget({ type, value });
    setBanReason("");
    setShowBanModal(true);
  };

  const submitBan = async () => {
    try {
      const payload = { reason: banReason || "Нарушение правил безопасности" };
      payload[banTarget.type] = banTarget.value;

      await axios.post("http://127.0.0.1:8000/admin/ip/ban", payload, {
        headers: { "x-username": username },
      });
      setShowBanModal(false);
      fetchData();
      alert(`✅ ${banTarget.value} успешно заблокирован!`);
    } catch (e) {
      alert("Ошибка при блокировке");
    }
  };

  if (!stats)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f1f5f9] text-blue-600 font-black tracking-widest animate-pulse">
        ИНИЦИАЛИЗАЦИЯ ТЕРМИНАЛА БЕЗОПАСНОСТИ...
      </div>
    );

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-slate-800 p-4 md:p-8 font-sans">
      {/* МОДАЛЬНОЕ ОКНО БАНА */}
      {showBanModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[9999]">
          <div className="bg-white p-6 rounded-2xl shadow-2xl w-96 border border-red-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-red-600 flex items-center gap-2">
                <AlertTriangle size={20} /> Блокировка
              </h3>
              <button
                onClick={() => setShowBanModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>
            <p className="text-sm mb-4 text-slate-500">
              Цель:{" "}
              <span className="font-mono text-slate-900 font-bold bg-slate-100 px-2 py-1 rounded">
                {banTarget.value}
              </span>
            </p>
            <input
              type="text"
              placeholder="Причина (опционально)"
              value={banReason}
              onChange={(e) => setBanReason(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-50 text-slate-900 border border-slate-200 outline-none focus:border-red-400 mb-6 focus:ring-2 focus:ring-red-100 transition-all"
            />
            <button
              onClick={submitBan}
              className="w-full py-3 bg-red-50 text-red-600 border border-red-200 rounded-xl font-bold hover:bg-red-600 hover:text-white transition"
            >
              ПОДТВЕРДИТЬ БЛОКИРОВКУ
            </button>
          </div>
        </div>
      )}

      {/* HEADER */}
      <header className="max-w-7xl mx-auto flex justify-between items-center mb-8 bg-white/80 backdrop-blur-md p-6 rounded-[32px] border border-white shadow-xl shadow-slate-200/50">
        <div className="flex items-center gap-4">
          <div className="bg-blue-50 p-3 rounded-2xl text-blue-600 border border-blue-100 shadow-sm">
            <Shield className="animate-pulse" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 uppercase tracking-wider">
              Security Admin
            </h1>
            <p className="text-[10px] text-blue-600 font-bold tracking-[0.2em] uppercase">
              Terminal Level 1 Access
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-slate-500 hover:text-red-600 font-bold transition-all px-5 py-2 hover:bg-red-50 rounded-2xl border border-transparent"
        >
          <LogOut size={18} /> ВЫХОД
        </button>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* ЛЕВАЯ КОЛОНКА (Статистика и Юзеры) */}
        <div className="xl:col-span-8 flex flex-col gap-8">
          {/* МЕТРИКИ */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-[32px] border border-white shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
              <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl">
                <Users size={24} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                  Клиенты БД
                </p>
                <p className="text-3xl font-black text-slate-900">
                  {stats.total_users}
                </p>
              </div>
            </div>

            <div
              className={`p-6 rounded-[32px] border shadow-sm flex items-center gap-4 transition-colors ${stats.threat_level !== "LOW" ? "bg-red-50 border-red-200" : "bg-white border-white"}`}
            >
              <div
                className={`p-4 rounded-2xl ${stats.threat_level !== "LOW" ? "bg-red-100 text-red-600 animate-pulse" : "bg-blue-50 text-blue-600"}`}
              >
                <Activity size={24} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                  Уровень угрозы
                </p>
                <p
                  className={`text-xl font-black ${stats.threat_level !== "LOW" ? "text-red-600" : "text-slate-900"}`}
                >
                  {stats.threat_level}
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[32px] border border-white shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
              <div className="p-4 bg-purple-50 text-purple-600 rounded-2xl">
                <Server size={24} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                  Нагрузка ЦП
                </p>
                <p className="text-3xl font-black text-slate-900">
                  {stats.server_load}%
                </p>
              </div>
            </div>
          </div>

          {/* ТАБЛИЦА ПОЛЬЗОВАТЕЛЕЙ */}
          <div className="bg-white rounded-[32px] border border-white shadow-sm overflow-hidden flex-1 flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="font-bold text-slate-900 tracking-wide flex items-center gap-2">
                <Users size={18} className="text-blue-500" /> АКТИВНЫЕ КЛИЕНТЫ
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-[10px] uppercase tracking-widest border-b border-slate-100">
                    <th className="p-4 font-bold">Логин</th>
                    <th className="p-4 font-bold">IP Адрес</th>
                    <th className="p-4 font-bold">Последний вход</th>
                    <th className="p-4 font-bold text-right">Действия</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {users.length === 0 ? (
                    <tr>
                      <td
                        colSpan="4"
                        className="p-8 text-center text-slate-400"
                      >
                        Нет данных
                      </td>
                    </tr>
                  ) : (
                    users.map((u, i) => (
                      <tr
                        key={i}
                        className="border-b border-slate-50 hover:bg-slate-50 transition"
                      >
                        <td className="p-4 font-bold text-slate-800 flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                          {u.username}
                        </td>
                        <td className="p-4 font-mono text-xs text-slate-500 bg-slate-50/50 rounded-lg m-2">
                          {u.last_ip || "Неизвестно"}
                        </td>
                        <td className="p-4 text-slate-500 text-xs">
                          {u.last_login !== "None" ? u.last_login : "Никогда"}
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => openBanModal("username", u.username)}
                            className="p-2 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition border border-red-100"
                            title="Забанить аккаунт"
                          >
                            <Ban size={14} />
                          </button>
                          {u.last_ip && (
                            <button
                              onClick={() => openBanModal("ip", u.last_ip)}
                              className="p-2 bg-orange-50 text-orange-500 hover:bg-orange-500 hover:text-white rounded-lg transition border border-orange-100"
                              title="Забанить IP"
                            >
                              <Shield size={14} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ПРАВАЯ КОЛОНКА (Логи) */}
        <div className="xl:col-span-4 bg-white rounded-[32px] border border-white shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <h2 className="font-bold text-slate-900 tracking-wide flex items-center gap-2">
              <Activity size={18} className="text-emerald-500" /> ЖУРНАЛ СОБЫТИЙ
            </h2>
            <span className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>{" "}
              Live Feed
            </span>
          </div>

          <div className="p-4 space-y-3 overflow-y-auto max-h-[600px] custom-scrollbar bg-slate-50/30">
            {logs.length === 0 ? (
              <p className="text-center text-slate-400 mt-10 text-sm">
                Логи чисты...
              </p>
            ) : (
              logs.map((log, i) => {
                const isError =
                  log.status.includes("FAIL") ||
                  log.status.includes("DENIED") ||
                  log.action.includes("BAN");
                return (
                  <div
                    key={i}
                    className={`p-3 rounded-2xl border transition-all hover:scale-[1.02] flex flex-col gap-1 ${isError ? "bg-red-50/50 border-red-100" : "bg-white border-slate-200 shadow-sm"}`}
                  >
                    <div className="flex justify-between items-center">
                      <span
                        className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${isError ? "bg-red-50 text-red-600 border-red-200" : "bg-blue-50 text-blue-600 border-blue-100"}`}
                      >
                        {log.action}
                      </span>
                      <span className="text-[9px] font-mono text-slate-400">
                        {log.timestamp.split(" ")[1]}
                      </span>
                    </div>
                    <div className="text-sm text-slate-600 mt-1">
                      <span className="font-bold text-slate-900">
                        {log.user || "SYSTEM"}
                      </span>
                      : {log.status}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono mt-1 bg-slate-50 px-2 py-1 rounded inline-block w-fit">
                      IP: {log.ip || "Localhost"}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
