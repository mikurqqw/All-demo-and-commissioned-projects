import { useState, useEffect } from "react";
import {
  Search,
  Filter,
  Download,
  AlertTriangle,
  ShieldAlert,
  CheckCircle,
  RefreshCw,
} from "lucide-react";

interface Incident {
  id: number;
  message: string;
  severity: string;
  status: string;
  timestamp: string;
}

export const IncidentsPage = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState("ALL");

  const fetchIncidents = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/alerts/history?limit=200",
      );
      const data = await response.json();

      // Фильтруем: показываем только ОТКРЫТЫЕ инциденты и только CRITICAL/WARNING
      const activeIncidents = data
        .filter(
          (item: any) =>
            item.status !== "Resolved" &&
            (item.severity === "CRITICAL" || item.severity === "WARNING"),
        )
        .map((item: any) => ({
          id: item.id,
          message: item.message,
          severity: item.severity,
          status: item.status || "Open",
          timestamp: new Date(item.timestamp).toLocaleString(),
        }));

      setIncidents(activeIncidents);
    } catch (error) {
      console.error("Ошибка загрузки инцидентов:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  // Функция закрытия инцидента
  const resolveIncident = async (id: number) => {
    try {
      await fetch(`http://127.0.0.1:8000/api/alerts/${id}/resolve`, {
        method: "POST",
      });
      setIncidents(incidents.filter((inc) => inc.id !== id)); // Убираем из списка моментально
    } catch (error) {
      console.error("Не удалось закрыть инцидент", error);
    }
  };

  const filteredIncidents = incidents.filter((inc) => {
    const matchesSearch = inc.message
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesSeverity =
      severityFilter === "ALL" || inc.severity === severityFilter;
    return matchesSearch && matchesSeverity;
  });

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] gap-6 animate-in fade-in">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold tracking-wider text-white font-orbitron">
            <ShieldAlert className="w-6 h-6 text-accent-red" />
            Incident Response Center
          </h1>
          <p className="mt-1 font-mono text-sm text-text-secondary">
            Open critical threats requiring action
          </p>
        </div>
        <div className="text-right">
          <div className="font-mono text-3xl font-bold text-accent-red">
            {filteredIncidents.length}
          </div>
          <div className="text-xs tracking-wider uppercase text-text-secondary">
            Active Incidents
          </div>
        </div>
      </div>

      <div className="bg-bg-surface border border-border-glass rounded-xl p-4 flex flex-wrap gap-4 items-center justify-between shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
        <div className="flex gap-4 flex-1 min-w-[300px]">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute w-4 h-4 -translate-y-1/2 left-3 top-1/2 text-text-secondary" />
            <input
              type="text"
              placeholder="Search threat details..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full py-2 pl-10 pr-4 text-sm text-white transition-colors border rounded-lg bg-bg-deep border-border-glass focus:outline-none focus:border-accent-blue"
            />
          </div>
          <div className="relative">
            <Filter className="absolute w-4 h-4 -translate-y-1/2 left-3 top-1/2 text-text-secondary" />
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="py-2 pl-10 pr-10 text-sm text-white transition-colors border rounded-lg appearance-none cursor-pointer bg-bg-deep border-border-glass focus:outline-none focus:border-accent-blue"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="WARNING">Warnings</option>
            </select>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchIncidents}
            className="p-2 transition-all border rounded-lg border-border-glass text-text-secondary hover:text-white hover:border-accent-blue hover:bg-accent-blue/10"
          >
            <RefreshCw
              className={`w-5 h-5 ${isLoading ? "animate-spin text-accent-blue" : ""}`}
            />
          </button>
          <button
            onClick={() =>
              window.open("http://127.0.0.1:8000/api/alerts/export", "_blank")
            }
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold transition-all border rounded-lg bg-bg-surface border-border-glass text-text-primary hover:border-accent-blue hover:text-white"
          >
            <Download className="w-4 h-4" /> Export TXT
          </button>
        </div>
      </div>

      <div className="flex-1 bg-bg-surface border border-border-glass rounded-xl overflow-hidden flex flex-col shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
        <div className="flex-1 overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10 border-b bg-bg-deep/50 border-border-glass backdrop-blur-md">
              <tr>
                <th className="px-6 py-4 text-xs font-medium tracking-wider uppercase text-text-secondary">
                  ID
                </th>
                <th className="px-6 py-4 text-xs font-medium tracking-wider uppercase text-text-secondary">
                  Timestamp
                </th>
                <th className="px-6 py-4 text-xs font-medium tracking-wider uppercase text-text-secondary">
                  Severity
                </th>
                <th className="w-1/2 px-6 py-4 text-xs font-medium tracking-wider uppercase text-text-secondary">
                  Event Details
                </th>
                <th className="px-6 py-4 text-xs font-medium tracking-wider text-right uppercase text-text-secondary">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-glass/30">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center">
                    <RefreshCw className="w-6 h-6 mx-auto mb-3 opacity-50 animate-spin text-text-secondary" />
                  </td>
                </tr>
              ) : filteredIncidents.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 font-mono text-center text-text-secondary"
                  >
                    No active incidents found. System is secure.
                  </td>
                </tr>
              ) : (
                filteredIncidents.map((incident) => (
                  <tr
                    key={incident.id}
                    className="transition-colors hover:bg-bg-deep/40 group"
                  >
                    <td className="px-6 py-3 font-mono text-sm text-text-secondary">
                      #{incident.id.toString().padStart(4, "0")}
                    </td>
                    <td className="px-6 py-3 font-mono text-sm text-text-primary whitespace-nowrap">
                      {incident.timestamp}
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] font-bold uppercase tracking-wider ${incident.severity === "CRITICAL" ? "border-accent-red text-accent-red bg-accent-red/10" : "border-accent-orange text-accent-orange bg-accent-orange/10"}`}
                      >
                        <AlertTriangle className="w-3 h-3" />{" "}
                        {incident.severity}
                      </span>
                    </td>
                    <td className="max-w-xl px-6 py-3 font-mono text-sm leading-relaxed text-white truncate">
                      {incident.message}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button
                        onClick={() => resolveIncident(incident.id)}
                        className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold transition-all border rounded-lg bg-bg-deep border-border-glass text-accent-green hover:bg-accent-green hover:text-bg-deep ml-auto"
                      >
                        <CheckCircle className="w-4 h-4" /> Resolve
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
