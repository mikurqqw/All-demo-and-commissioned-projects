import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  ShieldCheck,
  AlertTriangle,
  Activity,
  Zap,
  TrendingUp,
  Server,
  BrainCircuit,
  RefreshCw,
  Bot,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

const fallbackData = [
  { name: "00:00", alerts: 0, load: 20 },
  { name: "04:00", alerts: 0, load: 15 },
  { name: "08:00", alerts: 0, load: 60 },
  { name: "12:00", alerts: 0, load: 45 },
  { name: "16:00", alerts: 0, load: 85 },
  { name: "20:00", alerts: 0, load: 30 },
];

// Бронебойная функция для вывода текста (чтобы React не падал от объектов)
const safeRender = (val: any, fallback: string = "0") => {
  if (typeof val === "string" || typeof val === "number") return String(val);
  return fallback;
};

export const DashboardPage = () => {
  const { t } = useTranslation();
  const [insight, setInsight] = useState(
    "AI is standing by. Waiting for incoming data streams...",
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [chartData, setChartData] = useState<any[]>([]);

  const [summary, setSummary] = useState({
    protected_sites: 0,
    waf_blocks: 0,
    auto_bans: 0,
    uptime: "99.9%",
  });

  const fetchStats = async () => {
    try {
      // 1. Грузим график
      const resChart = await fetch("http://127.0.0.1:8000/api/alerts/stats");
      if (resChart.ok) {
        const data = await resChart.json();
        // ЗАЩИТА: Ставим только если это массив! Иначе график упадет.
        if (Array.isArray(data)) {
          setChartData(data);
        } else {
          setChartData([]);
        }
      }

      // 2. Грузим цифры
      const resSum = await fetch(
        "http://127.0.0.1:8000/api/system/dashboard-summary",
      );
      if (resSum.ok) {
        const data = await resSum.json();
        // ЗАЩИТА: Жестко парсим в числа и строки
        setSummary({
          protected_sites: Number(data?.protected_sites) || 0,
          waf_blocks: Number(data?.waf_blocks) || 0,
          auto_bans: Number(data?.auto_bans) || 0,
          uptime: String(data?.uptime || "99.9%"),
        });
      }
    } catch (e) {
      console.error("Failed to fetch real-time stats", e);
    }
  };

  const fetchAiInsight = async () => {
    setIsAnalyzing(true);
    setInsight("Инициализация нейросети. Анализ потока логов...");
    try {
      const res = await fetch("http://127.0.0.1:8000/api/ai/insight");
      if (!res.ok) throw new Error("API Error");
      const data = await res.json();

      // ЗАЩИТА: Проверяем, что пришла строка, а не объект с ошибкой
      let fullText =
        typeof data?.insight === "string"
          ? data.insight
          : "Анализ завершен, данные скрыты.";

      setInsight("");
      let i = 0;
      const typeWriter = setInterval(() => {
        setInsight((prev) => prev + fullText.charAt(i));
        i++;
        if (i >= fullText.length) clearInterval(typeWriter);
      }, 20);
    } catch (error) {
      setInsight("Ошибка: Локальный ИИ недоступен. Проверьте подключение.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const statsInterval = setInterval(fetchStats, 5000);

    const ws = new WebSocket("ws://127.0.0.1:8000/api/ws");
    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        // ЗАЩИТА: Меняем стейт только если данные это реально текст
        if (payload.type === "AI_INSIGHT" && typeof payload.data === "string") {
          setInsight(payload.data);
        }
      } catch (e) {
        // Игнорируем кривые сокет-сообщения
      }
    };

    return () => {
      ws.close();
      clearInterval(statsInterval);
    };
  }, []);

  return (
    <div className="flex flex-col w-full gap-6 duration-500 animate-in fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-wider uppercase font-orbitron text-text-primary">
          {safeRender(t("nav.dashboard"), "Dashboard")}{" "}
          <span className="text-accent-blue">Control Room</span>
        </h1>
        <div className="flex items-center gap-2 px-3 py-1 border rounded-full border-accent-green/30 bg-accent-green/5">
          <div className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />
          <span className="text-[10px] font-bold text-accent-green uppercase">
            System Shield: Active
          </span>
        </div>
      </div>

      <div className="relative p-1 overflow-hidden rounded-xl bg-gradient-to-r from-accent-blue/20 via-accent-cyan/10 to-transparent group">
        <div className="absolute inset-0 transition-opacity duration-1000 opacity-0 bg-gradient-to-r from-accent-blue/10 to-transparent group-hover:opacity-100"></div>
        <div className="relative z-10 flex flex-col items-center gap-6 p-5 border rounded-lg bg-bg-surface border-border-glass md:flex-row">
          <div className="flex flex-col items-center flex-shrink-0 gap-2">
            <div
              className={`p-4 rounded-full border ${isAnalyzing ? "bg-accent-blue/20 border-accent-blue animate-pulse" : "bg-bg-deep border-border-glass"}`}
            >
              <BrainCircuit
                className={`w-8 h-8 ${isAnalyzing ? "text-accent-blue" : "text-text-secondary"}`}
              />
            </div>
          </div>

          <div className="flex-1 w-full space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold tracking-widest text-white uppercase">
                <Bot className="w-4 h-4 text-accent-cyan" />
                SOC AI Assistant{" "}
                <span className="text-[10px] text-text-secondary font-mono border px-1 rounded">
                  QWEN 2.5
                </span>
              </h3>
              <button
                onClick={fetchAiInsight}
                disabled={isAnalyzing}
                className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold transition-colors border rounded bg-bg-deep border-border-glass text-accent-cyan hover:bg-accent-blue/10 disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <RefreshCw className="w-3 h-3 animate-spin" />
                ) : (
                  <Zap className="w-3 h-3" />
                )}
                {isAnalyzing ? "Анализирую..." : "Analyze Threats"}
              </button>
            </div>

            <div className="p-4 rounded border border-border-glass bg-[#050914] min-h-[80px] flex items-center shadow-[inset_0_0_20px_rgba(0,212,255,0.02)]">
              <p className="font-mono text-sm leading-relaxed text-text-secondary">
                {isAnalyzing && insight.length < 50 ? (
                  <span className="animate-pulse">
                    {safeRender(insight, "...")}
                  </span>
                ) : (
                  <span>
                    {safeRender(insight, "Ready.")}
                    <span className="inline-block w-1.5 h-4 ml-1 bg-accent-blue animate-pulse align-middle"></span>
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<ShieldCheck className="w-5 h-5 text-accent-blue" />}
          label="Protected Sites"
          value={safeRender(summary.protected_sites)}
          trend="Secure"
          color="blue"
        />
        <StatCard
          icon={<AlertTriangle className="w-5 h-5 text-accent-red" />}
          label="L7 Blocks (WAF)"
          value={safeRender(summary.waf_blocks)}
          trend="Active Defense"
          color="red"
        />
        <StatCard
          icon={<Zap className="w-5 h-5 text-accent-yellow" />}
          label="Auto-Bans"
          value={safeRender(summary.auto_bans)}
          trend="Strict"
          color="yellow"
        />
        <StatCard
          icon={<Activity className="w-5 h-5 text-accent-green" />}
          label="System Uptime"
          value={safeRender(summary.uptime, "99.9%")}
          trend="Stable"
          color="green"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="p-6 border bg-bg-surface border-border-glass rounded-xl">
          <h3 className="flex items-center gap-2 mb-6 text-sm font-bold tracking-widest text-white uppercase">
            <TrendingUp className="w-4 h-4 text-accent-blue" /> Threat Activity
            (24h)
          </h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {/* ЗАЩИТА: Рендерим график только если это точно массив */}
              <AreaChart
                data={
                  Array.isArray(chartData) && chartData.length > 0
                    ? chartData
                    : fallbackData
                }
              >
                <defs>
                  <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#1e293b"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  stroke="#64748b"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid #1e293b",
                  }}
                  itemStyle={{ color: "#00d4ff" }}
                />
                <Area
                  type="monotone"
                  dataKey="alerts"
                  stroke="#00d4ff"
                  fillOpacity={1}
                  fill="url(#colorAlerts)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 border bg-bg-surface border-border-glass rounded-xl">
          <h3 className="flex items-center gap-2 mb-6 text-sm font-bold tracking-widest text-white uppercase">
            <Server className="w-4 h-4 text-accent-green" /> Infrastructure Load
          </h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={fallbackData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#1e293b"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  stroke="#64748b"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid #1e293b",
                  }}
                />
                <Line
                  type="stepAfter"
                  dataKey="load"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, trend, color }: any) => {
  const colors: any = {
    blue: "border-accent-blue/20 hover:border-accent-blue",
    red: "border-accent-red/20 hover:border-accent-red",
    yellow: "border-accent-yellow/20 hover:border-accent-yellow",
    green: "border-accent-green/20 hover:border-accent-green",
  };
  return (
    <div
      className={`p-6 border bg-bg-surface rounded-xl transition-all duration-300 hover:-translate-y-1 ${colors[color]}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 border rounded-lg bg-bg-deep border-border-glass">
          {icon}
        </div>
        <span className="text-[10px] font-bold font-mono text-text-secondary uppercase">
          {trend}
        </span>
      </div>
      <div>
        <p className="mb-1 text-xs font-medium tracking-wider uppercase text-text-secondary">
          {safeRender(label)}
        </p>
        <p className="text-3xl font-bold text-white font-orbitron">
          {safeRender(value)}
        </p>
      </div>
    </div>
  );
};
