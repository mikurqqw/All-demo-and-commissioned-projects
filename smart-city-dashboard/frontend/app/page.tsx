"use client";
import AIChat from "../components/dashboard/AIChat";
import { useEffect, useState } from "react";
import { AlertTriangle, Car, Wind, ThermometerSun } from "lucide-react"; // Изменили иконку
import dynamic from "next/dynamic";
import KPICard from "../components/dashboard/KPICard";
import AdminPanel from "../components/dashboard/AdminPanel";
import { fetchCityData } from "../lib/api";
import { useCityStore } from "../lib/store"; // Подключили хранилище для счетчика

const CityMap = dynamic(() => import("../components/map/CityMap"), {
  ssr: false,
});

export default function Home() {
  const [realData, setRealData] = useState({
    temp: 14,
    aqi: 45,
    trafficScore: "4.2",
  });

  // Достаем список проблем из нашего "мозга"
  const { incidents } = useCityStore();

  useEffect(() => {
    fetchCityData().then((data) => {
      if (data.temp !== 0) setRealData(data);
    });
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 p-8 text-slate-900 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-800">
              Smart City Almaty
            </h1>
            <p className="text-slate-500 font-medium">
              Панель управления городом
            </p>
          </div>
          <div className="flex items-center space-x-2 bg-white px-4 py-1.5 rounded-full border border-slate-200 shadow-sm">
            <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping"></div>
            <span className="text-xs font-bold uppercase tracking-widest text-slate-600">
              Система активна
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <KPICard
            title="Температура"
            value={`${realData.temp}°C`}
            icon={ThermometerSun}
            trend="moderate"
            trendPercent="API"
            status="normal"
          />
          <KPICard
            title="Трафик города"
            value={realData.trafficScore}
            icon={Car}
            trend="moderate"
            trendPercent="API"
            status={
              parseFloat(realData.trafficScore) > 7 ? "critical" : "normal"
            }
          />
          <KPICard
            title="Индекс Воздуха"
            value={realData.aqi}
            icon={Wind}
            trend="moderate"
            trendPercent="API"
            status={realData.aqi > 100 ? "critical" : "normal"}
          />

          {/* НОВАЯ КАРТОЧКА: Считает проблемы на карте */}
          <KPICard
            title="Активные проблемы"
            value={incidents.length}
            icon={AlertTriangle}
            trend="moderate"
            trendPercent="На карте"
            status={incidents.length > 0 ? "warning" : "normal"}
          />
        </div>
        <AIChat />
        <CityMap />
        <AdminPanel />
      </div>
    </main>
  );
}
