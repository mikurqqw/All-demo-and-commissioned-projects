import { useState, useEffect } from "react";
import {
  Server,
  GlobeLock,
  Plus,
  ExternalLink,
  ShieldCheck,
  Trash2,
  RefreshCw,
  Cpu,
  Monitor,
} from "lucide-react";

export const AssetsPage = () => {
  const [activeType, setActiveType] = useState<"endpoints" | "sites">(
    "endpoints",
  );
  const [sites, setSites] = useState<any[]>([]);
  const [endpoints, setEndpoints] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // --- Загрузка Сайтов ---
  const fetchSites = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/core/sites");
      if (res.ok) {
        const data = await res.json();
        setSites(data);
      }
    } catch (error) {
      console.error("Failed to fetch sites");
    } finally {
      setIsLoading(false);
    }
  };

  // --- Загрузка Эндпоинтов ---
  const fetchEndpoints = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/core/assets");
      if (res.ok) {
        const data = await res.json();
        setEndpoints(data);
      }
    } catch (error) {
      console.error("Failed to fetch endpoints");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (activeType === "sites") {
      fetchSites();
    } else {
      fetchEndpoints();
    }
  }, [activeType]);

  // --- Управление Сайтами ---
  const handleAddSite = async () => {
    const domain = prompt("Enter website domain to protect (e.g., mysite.kz):");
    if (!domain) return;
    try {
      await fetch("http://127.0.0.1:8000/api/core/sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain }),
      });
      fetchSites();
    } catch (err) {
      alert("Network error.");
    }
  };

  const handleDeleteSite = async (id: number) => {
    if (
      !confirm("Are you sure you want to remove WAF protection from this site?")
    )
      return;
    try {
      await fetch(`http://127.0.0.1:8000/api/core/sites/${id}`, {
        method: "DELETE",
      });
      fetchSites();
    } catch (err) {
      console.error("Delete failed");
    }
  };

  // --- Управление Эндпоинтами ---
  const handleAddEndpoint = async () => {
    const name = prompt("Enter endpoint name (e.g., DB-Server-01):");
    if (!name) return;
    const ip = prompt("Enter IP Address (e.g., 192.168.1.50):");
    if (!ip) return;
    const os = prompt("Enter Operating System (e.g., Ubuntu 22.04):");
    if (!os) return;

    try {
      await fetch("http://127.0.0.1:8000/api/core/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, ip, os }),
      });
      fetchEndpoints();
    } catch (err) {
      alert("Network error.");
    }
  };

  const handleDeleteEndpoint = async (id: number) => {
    if (!confirm("Remove this endpoint from monitoring?")) return;
    try {
      await fetch(`http://127.0.0.1:8000/api/core/assets/${id}`, {
        method: "DELETE",
      });
      fetchEndpoints();
    } catch (err) {
      console.error("Delete failed");
    }
  };

  return (
    <div className="flex flex-col gap-6 duration-500 animate-in fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-widest text-white uppercase font-orbitron">
          Asset <span className="text-accent-blue">Inventory</span>
        </h1>
        <div className="flex p-1 border rounded-lg bg-bg-surface border-border-glass">
          <button
            onClick={() => setActiveType("endpoints")}
            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
              activeType === "endpoints"
                ? "bg-accent-blue text-bg-deep shadow-[0_0_10px_rgba(0,212,255,0.3)]"
                : "text-text-secondary hover:text-white"
            }`}
          >
            Endpoints
          </button>
          <button
            onClick={() => setActiveType("sites")}
            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
              activeType === "sites"
                ? "bg-accent-blue text-bg-deep shadow-[0_0_10px_rgba(0,212,255,0.3)]"
                : "text-text-secondary hover:text-white"
            }`}
          >
            Web Sites (WAF)
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-20 text-text-secondary">
          <RefreshCw className="w-8 h-8 animate-spin" />
        </div>
      ) : activeType === "sites" ? (
        // ==========================================
        // ВКЛАДКА SITES (WAF)
        // ==========================================
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div
            onClick={handleAddSite}
            className="border border-dashed border-border-glass rounded-xl p-6 flex flex-col items-center justify-center gap-4 hover:border-accent-blue/50 hover:bg-accent-blue/5 transition-all cursor-pointer bg-bg-surface/30 group min-h-[200px]"
          >
            <div className="p-4 transition-transform rounded-full bg-accent-blue/10 text-accent-blue group-hover:scale-110">
              <Plus className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold uppercase transition-colors text-text-secondary group-hover:text-white">
              Protect New Website
            </p>
          </div>

          {sites.map((site) => (
            <div
              key={site.id}
              className="relative p-6 overflow-hidden transition-all border shadow-lg bg-bg-surface border-border-glass hover:border-accent-blue/30 rounded-xl group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-2 border rounded-lg bg-bg-deep border-border-glass">
                  <GlobeLock
                    className={`w-5 h-5 ${site.status === "Pending" ? "text-accent-yellow animate-pulse" : "text-accent-green"}`}
                  />
                </div>
                <div className="flex gap-2">
                  <span
                    className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${site.status === "Pending" ? "bg-accent-yellow/10 text-accent-yellow border-accent-yellow/20" : "bg-accent-green/10 text-accent-green border-accent-green/20"}`}
                  >
                    {site.status}
                  </span>
                  <button
                    onClick={() => handleDeleteSite(site.id)}
                    className="transition-colors text-text-secondary hover:text-accent-red"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h3 className="flex items-center gap-2 mb-1 text-lg font-bold text-white">
                {site.domain}{" "}
                <ExternalLink className="w-3 h-3 cursor-pointer text-text-secondary hover:text-accent-blue" />
              </h3>
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck
                  className={`w-3.5 h-3.5 ${site.waf_active ? "text-accent-blue" : "text-text-secondary"}`}
                />
                <p className="font-mono text-xs text-text-secondary">
                  WAF:{" "}
                  {site.waf_active ? (
                    <span className="text-accent-blue">ACTIVE</span>
                  ) : (
                    "DISABLED"
                  )}
                </p>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg bg-bg-deep border-border-glass">
                <span className="text-[10px] text-text-secondary uppercase font-bold tracking-wider">
                  Threats Blocked
                </span>
                <span className="font-mono text-sm font-bold text-accent-red">
                  {site.threats_blocked}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        // ==========================================
        // ВКЛАДКА ENDPOINTS (МОНИТОРИНГ УСТРОЙСТВ)
        // ==========================================
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div
            onClick={handleAddEndpoint}
            className="border border-dashed border-border-glass rounded-xl p-6 flex flex-col items-center justify-center gap-4 hover:border-accent-blue/50 hover:bg-accent-blue/5 transition-all cursor-pointer bg-bg-surface/30 group min-h-[200px]"
          >
            <div className="p-4 transition-transform rounded-full bg-accent-blue/10 text-accent-blue group-hover:scale-110">
              <Plus className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold uppercase transition-colors text-text-secondary group-hover:text-white">
              Add Endpoint Agent
            </p>
          </div>

          {endpoints.map((ep) => (
            <div
              key={ep.id}
              className="relative p-6 overflow-hidden transition-all border shadow-lg bg-bg-surface border-border-glass hover:border-accent-blue/30 rounded-xl group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-2 border rounded-lg bg-bg-deep border-border-glass">
                  <Server
                    className={`w-5 h-5 ${ep.status === "Offline" ? "text-text-secondary" : "text-accent-cyan"}`}
                  />
                </div>
                <div className="flex gap-2">
                  <span
                    className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${ep.status === "Offline" ? "bg-bg-deep text-text-secondary border-border-glass" : "bg-accent-green/10 text-accent-green border-accent-green/20"}`}
                  >
                    {ep.status}
                  </span>
                  <button
                    onClick={() => handleDeleteEndpoint(ep.id)}
                    className="transition-colors text-text-secondary hover:text-accent-red"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h3 className="mb-1 text-lg font-bold text-white">{ep.name}</h3>
              <p className="mb-4 font-mono text-sm text-text-secondary">
                {ep.ip}
              </p>

              <div className="flex gap-2 mt-auto">
                <div className="flex flex-1 items-center gap-2 p-2.5 border rounded-lg bg-bg-deep border-border-glass">
                  <Monitor className="w-4 h-4 text-text-secondary" />
                  <span className="text-xs font-bold text-white truncate">
                    {ep.os}
                  </span>
                </div>
                <div className="flex items-center gap-2 p-2.5 border rounded-lg bg-bg-deep border-border-glass">
                  <Cpu
                    className={`w-4 h-4 ${ep.load === "High" ? "text-accent-red" : "text-accent-blue"}`}
                  />
                  <span
                    className={`text-xs font-bold ${ep.load === "High" ? "text-accent-red" : "text-white"}`}
                  >
                    {ep.load}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
