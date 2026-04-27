import { useState, useEffect, useRef } from "react";
import Globe from "react-globe.gl";
import { Server, RefreshCw, Trash2 } from "lucide-react";

interface ThreatEvent {
  id: string;
  time: string;
  message: string;
  ip: string;
  lat: number;
  lng: number;
  severity: string;
}

export const ThreatMapPage = () => {
  const globeRef = useRef<any>();
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 600 });
  const [feed, setFeed] = useState<ThreatEvent[]>([]);
  const [pointsData, setPointsData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // ЖЕСТКАЯ ФИКСАЦИЯ НА АЛМАТЫ
  const ALMATY_LAT = 43.2389;
  const ALMATY_LNG = 76.8897;

  const parseAlert = (rawAlert: any) => {
    const isCritical =
      rawAlert.message.includes("CRITICAL") || rawAlert.message.includes("WAF");
    const ipMatch = rawAlert.message.match(/IP\s([\d\.]+)/);
    const ip = ipMatch ? ipMatch[1] : "127.0.0.1";

    // НИКАКОЙ ГЕНЕРАЦИИ, СТРОГО ОДНИ КООРДИНАТЫ
    return {
      id: rawAlert.id?.toString() || Math.random().toString(),
      time: new Date(rawAlert.timestamp || Date.now()).toLocaleTimeString(
        "ru-RU",
      ),
      message: rawAlert.message,
      ip: ip,
      lat: ALMATY_LAT,
      lng: ALMATY_LNG,
      severity: isCritical ? "CRITICAL" : "WARNING",
    };
  };

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch(
          "http://127.0.0.1:8000/api/alerts/history?limit=15",
        );
        const data = await res.json();
        const formatted = data.map((item: any) => parseAlert(item));
        setFeed(formatted);

        const initialPoints = formatted.map((ev: ThreatEvent) => ({
          lat: ev.lat,
          lng: ev.lng,
          color: ev.severity === "CRITICAL" ? "#ff0000" : "#00d4ff",
        }));
        setPointsData(initialPoints);
      } catch (e) {
        console.error("History fetch failed");
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();

    const ws = new WebSocket("ws://127.0.0.1:8000/api/ws");
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "NEW_ALERT") {
        const newEvent = parseAlert({
          message: data.data.message || data.data,
          id: data.data.id || Math.random(),
          timestamp: new Date(),
        });

        setFeed((prev) => [newEvent, ...prev].slice(0, 20));

        const newPoint = {
          lat: ALMATY_LAT, // ЖЕСТКО АЛМАТЫ
          lng: ALMATY_LNG, // ЖЕСТКО АЛМАТЫ
          color: newEvent.severity === "CRITICAL" ? "#ff0000" : "#00d4ff",
        };

        setPointsData([newPoint]); // Оставляем только ОДНУ точку, чтобы она не дублировалась
      }
    };

    return () => ws.close();
  }, []);

  // Камера смотрит ТОЛЬКО на Алматы
  useEffect(() => {
    if (globeRef.current) {
      globeRef.current.pointOfView(
        { lat: ALMATY_LAT, lng: ALMATY_LNG, altitude: 1.5 },
        1500,
      );
    }
  }, [isLoading]);

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      setDimensions({
        width: entries[0].contentRect.width,
        height: entries[0].contentRect.height,
      });
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const handleClearData = () => {
    setFeed([]);
    setPointsData([]);
  };

  return (
    <div className="flex gap-6 h-[calc(100vh-100px)] w-full">
      <div className="w-[350px] flex flex-col gap-4 shrink-0">
        <div className="flex items-center justify-between px-4 py-3 border bg-bg-surface border-border-glass rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-accent-blue animate-pulse shadow-[0_0_10px_rgba(0,212,255,0.8)]"></div>
            <h2 className="text-lg font-bold text-white font-orbitron">
              Live Threat Feed
            </h2>
          </div>
          <button
            onClick={handleClearData}
            title="Clear Map"
            className="p-1.5 transition-colors rounded-lg text-text-secondary hover:text-accent-red hover:bg-accent-red/10 border border-transparent hover:border-accent-red/30"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 p-2 overflow-y-auto border bg-bg-surface border-border-glass rounded-xl custom-scrollbar shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
          {isLoading ? (
            <div className="flex items-center justify-center h-full text-text-secondary">
              <RefreshCw className="w-5 h-5 mr-2 animate-spin" /> Map
              Centering...
            </div>
          ) : feed.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full opacity-50 text-text-secondary">
              <Server className="w-10 h-10 mb-3 animate-pulse" />
              <span className="font-mono text-sm text-center">
                Zone Secure. No threats in sector.
              </span>
            </div>
          ) : (
            <div className="space-y-3">
              {feed.map((item) => (
                <div
                  key={item.id}
                  className={`p-3 border rounded-lg bg-bg-deep/80 backdrop-blur-sm transition-all hover:scale-[1.02] ${item.severity === "CRITICAL" ? "border-accent-red/50 shadow-[inset_0_0_15px_rgba(255,0,0,0.15)]" : "border-border-glass hover:border-accent-blue/30"}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${item.severity === "CRITICAL" ? "bg-accent-red/10 text-accent-red border-accent-red shadow-[0_0_10px_rgba(255,0,0,0.2)]" : "bg-accent-blue/10 text-accent-blue border-accent-blue shadow-[0_0_10px_rgba(0,212,255,0.2)]"}`}
                    >
                      {item.severity}
                    </span>
                    <span className="text-[10px] font-mono text-text-secondary border border-border-glass px-1.5 rounded">
                      {item.time}
                    </span>
                  </div>
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="text-[10px] text-text-secondary uppercase">
                      Source IP:
                    </span>
                    <span className="font-mono text-xs font-bold text-white">
                      {item.ip}
                    </span>
                  </div>
                  <p className="text-xs leading-snug break-words text-text-secondary">
                    {item.message.replace(/\[.*?\]\s*/, "")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative flex-1 overflow-hidden border bg-[#02050A] border-border-glass rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.3)]"
      >
        <div className="absolute inset-0 flex items-center justify-center cursor-move">
          <Globe
            ref={globeRef}
            width={dimensions.width}
            height={dimensions.height}
            globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
            backgroundColor="rgba(0,0,0,0)"
            pointsData={pointsData}
            pointLat="lat"
            pointLng="lng"
            pointColor="color"
            pointAltitude={0.02}
            pointRadius={0.4}
            ringsData={pointsData}
            ringLat="lat"
            ringLng="lng"
            ringColor="color"
            ringMaxRadius={4}
            ringPropagationSpeed={2}
            ringRepeatPeriod={800}
          />
        </div>
        <div className="absolute px-4 py-2 border rounded-lg bottom-6 right-6 bg-black/60 backdrop-blur-md border-border-glass">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-accent-green animate-pulse"></div>
            <span className="font-mono text-xs font-bold uppercase text-accent-green">
              Active Zone: Almaty
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
