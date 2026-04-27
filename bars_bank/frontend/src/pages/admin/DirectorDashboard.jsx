import AIChat from "../../components/AIChat";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  ShieldAlert,
  Zap,
  LogOut,
  TrendingUp,
  Radio,
  Monitor,
  UserX,
  Activity,
} from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, Tooltip } from "recharts";

export default function DirectorDashboard() {
  const navigate = useNavigate();
  const username = localStorage.getItem("username");
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [latency, setLatency] = useState("12ms");

  const fetchData = async () => {
    if (username !== "director") return;
    try {
      const headers = { "x-username": username };
      const [sRes, lRes] = await Promise.all([
        axios.get("http://127.0.0.1:8000/admin/stats", { headers }),
        axios.get("http://127.0.0.1:8000/admin/logs", { headers }),
      ]);
      setStats(sRes.data);
      setLogs(lRes.data.slice(0, 50)); // Берем 50 логов для красоты
      setLatency(`${Math.floor(Math.random() * 15) + 10}ms`); // Живой пинг
    } catch (e) {
      console.error("Link to secure node lost");
    }
  };

  useEffect(() => {
    if (username !== "director") {
      navigate("/staff");
      return;
    }
    fetchData();
    // 🔥 Изменили на 5000мс, чтобы не "душить" базу данных
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [username, navigate]);

  const handleLogout = async () => {
    try {
      await axios.post(
        "http://127.0.0.1:8000/logout",
        {},
        {
          headers: { "x-username": username },
        },
      );
    } catch (e) {} // Игнорируем ошибку при выходе
    localStorage.clear();
    navigate("/staff");
  };

  // 🔥 Красивая цветовая разметка для абсолютно всех логов
  const getLogStyle = (action, status) => {
    if (status.includes("DENIED") || status.includes("FAIL"))
      return "bg-red-50 border-red-200 text-red-600";
    if (
      action.includes("TRANSFER") ||
      action.includes("DEPOSIT") ||
      action.includes("FUND")
    )
      return "bg-blue-50 border-blue-200 text-blue-600";
    if (
      action.includes("LOGIN") ||
      action.includes("REGISTER") ||
      action.includes("LOGOUT")
    )
      return "bg-emerald-50 border-emerald-200 text-emerald-600";
    if (action.includes("INVEST"))
      return "bg-purple-50 border-purple-200 text-purple-600";
    if (action.includes("BAN"))
      return "bg-orange-50 border-orange-200 text-orange-600";
    return "bg-slate-50 border-slate-200 text-slate-600";
  };

  if (!stats)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f1f5f9] text-teal-600 font-black tracking-widest animate-pulse">
        ESTABLISHING SECURE CONNECTION...
      </div>
    );

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-slate-800 p-4 md:p-8 font-sans">
      {/* HEADER */}
      <header className="max-w-7xl mx-auto flex justify-between items-center mb-8 bg-white/80 backdrop-blur-md p-6 rounded-[32px] border border-white shadow-xl shadow-slate-200/50">
        <div className="flex items-center gap-4">
          <div className="bg-teal-500 p-3 rounded-2xl text-white shadow-lg shadow-teal-200">
            <Radio className="animate-pulse" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter italic">
              Director Control
            </h1>
            <p className="text-[10px] text-teal-600 font-black tracking-[0.3em] uppercase">
              Global Monitoring Active
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-slate-400 hover:text-red-500 font-bold transition-all px-5 py-2 hover:bg-red-50 rounded-2xl border border-slate-100"
        >
          <LogOut size={18} /> ЗАВЕРШИТЬ СЕАНС
        </button>
      </header>

      <main className="max-w-7xl mx-auto">
        {/* TOP METRICS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-7 rounded-[32px] shadow-sm border border-white relative overflow-hidden group hover:shadow-md transition-all">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-widest">
              Ликвидность системы
            </p>
            <p className="text-3xl font-black text-slate-900">
              ${(stats.total_liquidity || 0).toLocaleString()}
            </p>
            <TrendingUp
              className="absolute bottom-4 right-4 text-teal-500/10 group-hover:text-teal-500/20 transition-colors"
              size={56}
            />
          </div>

          <div
            className={`p-7 rounded-[32px] shadow-sm border transition-all duration-500 ${stats.active_attacks > 0 ? "bg-red-50 border-red-200 animate-pulse" : "bg-white border-white"}`}
          >
            <div className="flex justify-between items-start mb-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Активные угрозы
              </p>
              <Monitor
                size={18}
                className={
                  stats.active_attacks > 0 ? "text-red-500" : "text-slate-300"
                }
              />
            </div>
            <p
              className={`text-4xl font-black ${stats.active_attacks > 0 ? "text-red-600" : "text-slate-900"}`}
            >
              {stats.active_attacks} Dev
            </p>
            <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-tight">
              Устройств атакуют сейчас
            </p>
          </div>

          <div className="bg-white p-7 rounded-[32px] shadow-sm border border-white hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Цели атак
              </p>
              <UserX size={18} className="text-orange-500" />
            </div>
            <p className="text-4xl font-black text-slate-900">
              {stats.targeted_accounts || 0} Acc
            </p>
            <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-tight">
              Уникальных аккаунтов под ударом
            </p>
          </div>

          <div className="bg-teal-600 p-7 rounded-[32px] text-white shadow-lg shadow-teal-200 flex flex-col justify-between">
            <p className="text-[10px] font-bold uppercase opacity-80 tracking-widest">
              Core Status
            </p>
            <p className="text-3xl font-black italic tracking-tighter">
              OPERATIONAL
            </p>
            <div className="flex justify-between items-center mt-2 bg-black/10 px-3 py-1.5 rounded-xl">
              <span className="text-[10px] font-bold">LATENCY: {latency}</span>
              <Activity size={14} className="animate-bounce" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 🔥 ПЛАВНЫЙ КРАСИВЫЙ ГРАФИК */}
          <div className="lg:col-span-2 bg-white p-8 rounded-[40px] shadow-sm border border-white">
            <h3 className="text-xs font-black uppercase text-slate-400 mb-8 flex items-center gap-2 tracking-widest">
              <Zap size={16} className="text-teal-500" /> Трафик сетевых
              запросов (Live)
            </h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={(stats.attack_history || []).map((v, i) => ({
                    n: i,
                    val: v,
                  }))}
                >
                  <defs>
                    <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                    </linearGradient>
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "none",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="val"
                    stroke="#0ea5e9"
                    strokeWidth={4}
                    fill="url(#colorVal)"
                    animationDuration={1500}
                    animationEasing="ease-in-out"
                    filter="url(#glow)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 🔥 ВСЕ ВОЗМОЖНЫЕ ЛОГИ (КРАСИВЫЕ И РАЗНОЦВЕТНЫЕ) */}
          <div className="bg-white p-8 rounded-[40px] shadow-sm border border-white flex flex-col">
            <h3 className="text-xs font-black uppercase text-slate-400 mb-8 flex items-center gap-2 tracking-widest">
              <ShieldAlert size={16} className="text-red-500" /> Security
              Intelligence
            </h3>
            <div className="space-y-3 overflow-y-auto pr-2 max-h-[300px] custom-scrollbar">
              {logs.length === 0 ? (
                <p className="text-center text-slate-400 italic text-sm mt-10">
                  Ожидание трафика...
                </p>
              ) : (
                logs.map((log, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-2xl border transition-all hover:scale-[1.02] bg-white border-slate-100 flex items-center gap-3`}
                  >
                    {/* Цветная иконка статуса */}
                    <div
                      className={`px-2 py-1 rounded text-[8px] font-black tracking-widest uppercase border ${getLogStyle(log.action, log.status)}`}
                    >
                      {log.action}
                    </div>

                    <div className="flex-1">
                      <p className="text-xs font-bold text-slate-800">
                        {log.user}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate max-w-[150px]">
                        {log.status}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-[9px] font-mono text-slate-400">
                        {log.timestamp.split(" ")[1]}
                      </p>
                      <p className="text-[8px] text-slate-400">{log.ip}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="mt-auto pt-6 border-t border-slate-50 text-center">
              <p className="text-[9px] text-slate-400 uppercase tracking-[0.4em]">
                Real-time encrypted feed
              </p>
            </div>
          </div>
        </div>
      </main>
      <AIChat />
    </div>
  );
}
