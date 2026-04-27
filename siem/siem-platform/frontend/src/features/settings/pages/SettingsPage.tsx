import { useState, useEffect } from "react";
import {
  Users,
  FileText,
  Activity,
  Plus,
  Server,
  Cpu,
  Database,
  HardDrive,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  GlobeLock,
  ShieldCheck,
  Trash2,
} from "lucide-react";

const TABS = [
  { id: "users", label: "User Management", icon: Users },
  { id: "system", label: "System Info & WAF", icon: Activity },
  { id: "audit", label: "Audit Log", icon: FileText },
];

export const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState("users");

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] w-full gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-orbitron text-text-primary">
          System Settings
        </h1>
      </div>

      <div className="flex flex-1 gap-6 overflow-hidden">
        <div className="w-[260px] flex-shrink-0 p-4 h-full flex flex-col gap-2 bg-bg-surface border border-border-glass rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.2)]">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors w-full text-left ${
                activeTab === tab.id
                  ? "bg-accent-blue/10 text-accent-blue border border-accent-blue/30 shadow-[inset_0_0_10px_rgba(0,212,255,0.1)]"
                  : "text-text-secondary hover:text-text-primary hover:bg-bg-deep/50"
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span className="text-sm font-medium">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-col flex-1 p-0 overflow-y-auto custom-scrollbar bg-bg-surface border border-border-glass rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.2)] relative">
          {activeTab === "users" && <UsersTab />}
          {activeTab === "system" && <SystemTab />}
          {activeTab === "audit" && <AuditTab />}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// ВКЛАДКА: УПРАВЛЕНИЕ ПОЛЬЗОВАТЕЛЯМИ
// ==========================================
const UsersTab = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);
  const [newUser, setNewUser] = useState({
    email: "",
    full_name: "",
    password: "",
    role: "analyst",
  });

  const fetchUsers = () => {
    fetch("http://127.0.0.1:8000/api/auth/users")
      .then((res) => res.json())
      .then((data) => {
        setUsers(data);
        setIsLoading(false);
      })
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async () => {
    if (!newUser.email || !newUser.password)
      return alert("Email and Password required");
    setIsLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });
      if (res.ok) {
        fetchUsers();
        setIsModalOpen(false);
        setNewUser({ email: "", full_name: "", password: "", role: "analyst" });
      } else {
        const errorData = await res.json();
        alert(`Error: ${errorData.detail}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex flex-col h-full">
      <div className="flex items-center justify-between p-6 border-b border-border-glass bg-bg-surface/30">
        <div>
          <h2 className="text-lg font-bold text-text-primary">
            User Management
          </h2>
          <p className="mt-1 text-xs text-text-secondary">
            Manage operators and their access levels
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg bg-accent-blue text-bg-deep hover:bg-accent-blue/80"
        >
          <Plus className="w-4 h-4" /> Invite User
        </button>
      </div>

      <div className="p-6 overflow-x-auto">
        {isLoading && users.length === 0 ? (
          <div className="text-text-secondary">
            <RefreshCw className="inline mr-2 animate-spin" /> Loading users...
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase border-b text-text-secondary border-border-glass">
              <tr>
                <th className="px-4 pb-3">Operator</th>
                <th className="px-4 pb-3">Email</th>
                <th className="px-4 pb-3">Role</th>
                <th className="px-4 pb-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-glass/50">
              {users.map((u) => (
                <tr
                  key={u.id}
                  className="transition-colors hover:bg-bg-deep/50"
                >
                  <td className="px-4 py-4 font-bold text-white">
                    {u.full_name || "Unknown"}
                  </td>
                  <td className="px-4 py-4 text-text-secondary">{u.email}</td>
                  <td className="px-4 py-4">
                    <span
                      className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded border ${
                        u.role === "admin"
                          ? "border-accent-orange text-accent-orange"
                          : "border-accent-cyan text-accent-cyan"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-4 font-bold text-right">
                    {u.is_active ? (
                      <span className="text-accent-green">Active</span>
                    ) : (
                      <span className="text-accent-red">Suspended</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {isModalOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-xl">
          <div className="w-full max-w-md p-6 border shadow-2xl bg-bg-surface border-border-glass rounded-xl">
            <h2 className="mb-4 text-lg font-bold text-white uppercase font-orbitron">
              Initialize Operator
            </h2>
            <div className="mb-6 space-y-4">
              <input
                type="text"
                placeholder="Full Name"
                value={newUser.full_name}
                onChange={(e) =>
                  setNewUser({ ...newUser, full_name: e.target.value })
                }
                className="w-full bg-bg-deep border border-border-glass rounded-lg p-2.5 text-white text-sm outline-none focus:border-accent-blue"
              />
              <input
                type="email"
                placeholder="Email Address (required)"
                value={newUser.email}
                onChange={(e) =>
                  setNewUser({ ...newUser, email: e.target.value })
                }
                className="w-full bg-bg-deep border border-border-glass rounded-lg p-2.5 text-white text-sm outline-none focus:border-accent-blue"
              />
              <input
                type="password"
                placeholder="Access Password (required)"
                value={newUser.password}
                onChange={(e) =>
                  setNewUser({ ...newUser, password: e.target.value })
                }
                className="w-full bg-bg-deep border border-border-glass rounded-lg p-2.5 text-white text-sm outline-none focus:border-accent-blue"
              />
              <select
                value={newUser.role}
                onChange={(e) =>
                  setNewUser({ ...newUser, role: e.target.value })
                }
                className="w-full bg-bg-deep border border-border-glass rounded-lg p-2.5 text-white text-sm outline-none focus:border-accent-blue"
              >
                <option value="analyst">Analyst</option>
                <option value="admin">Administrator</option>
                <option value="ciso">CISO</option>
              </select>
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-sm text-text-secondary hover:text-white"
              >
                Abort
              </button>
              <button
                onClick={handleCreateUser}
                disabled={isLoading}
                className="px-4 py-2 text-sm font-bold rounded-lg bg-accent-blue text-bg-deep disabled:opacity-50"
              >
                {isLoading ? "Saving..." : "Save Member"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================================
// ВКЛАДКА: СИСТЕМНАЯ ИНФОРМАЦИЯ & ЗАЩИЩАЕМЫЕ САЙТЫ
// ==========================================
const SystemTab = () => {
  const [stats, setStats] = useState({
    cpu: 0,
    ram: 0,
    ram_gb: 0,
    ram_total_gb: 0,
    disk: 0,
    disk_gb: 0,
    disk_total_gb: 0,
  });
  const [sites, setSites] = useState<any[]>([]);

  const fetchSites = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/core/sites");
      if (res.ok) setSites(await res.json());
    } catch (error) {
      console.error("Failed to fetch sites");
    }
  };

  useEffect(() => {
    fetchSites(); // Загружаем список защищаемых сайтов

    const fetchStats = () => {
      fetch("http://127.0.0.1:8000/api/system/stats")
        .then((res) => res.json())
        .then((data) => setStats(data))
        .catch((err) => console.error("Stats error:", err));
    };

    fetchStats();
    const interval = setInterval(fetchStats, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleAddSite = async () => {
    const domain = prompt(
      "Enter website domain to protect (e.g., test-shop.local):",
    );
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
    if (!confirm("Remove WAF protection from this site?")) return;
    try {
      await fetch(`http://127.0.0.1:8000/api/core/sites/${id}`, {
        method: "DELETE",
      });
      fetchSites();
    } catch (err) {
      console.error("Delete failed");
    }
  };

  return (
    <div className="p-6 space-y-10">
      {/* СЕКЦИЯ 1: ЖЕЛЕЗО */}
      <div>
        <div className="mb-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-text-primary">
            <Server className="w-5 h-5 text-accent-blue" /> Host Machine
            Performance (Live)
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="p-5 transition-all border border-border-glass rounded-xl bg-bg-deep group hover:border-accent-blue/30">
            <div className="flex justify-between mb-4">
              <span className="text-xs font-bold uppercase text-text-secondary">
                Core Load
              </span>
              <Cpu className="w-5 h-5 text-accent-blue" />
            </div>
            <div className="mb-2 font-mono text-3xl text-white">
              {stats.cpu}%
            </div>
            <div className="w-full bg-bg-surface h-1.5 rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-500 bg-accent-blue"
                style={{ width: `${stats.cpu}%` }}
              ></div>
            </div>
          </div>

          <div className="p-5 transition-all border border-border-glass rounded-xl bg-bg-deep group hover:border-accent-green/30">
            <div className="flex justify-between mb-4">
              <span className="text-xs font-bold uppercase text-text-secondary">
                Mem Usage
              </span>
              <Database className="w-5 h-5 text-accent-green" />
            </div>
            <div className="mb-2 font-mono text-2xl text-white">
              {stats.ram_gb}{" "}
              <span className="text-sm text-text-secondary">
                / {stats.ram_total_gb} GB
              </span>
            </div>
            <div className="w-full bg-bg-surface h-1.5 rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-500 bg-accent-green"
                style={{ width: `${stats.ram}%` }}
              ></div>
            </div>
          </div>

          <div className="p-5 transition-all border border-border-glass rounded-xl bg-bg-deep group hover:border-accent-orange/30">
            <div className="flex justify-between mb-4">
              <span className="text-xs font-bold uppercase text-text-secondary">
                Disk Stat
              </span>
              <HardDrive className="w-5 h-5 text-accent-orange" />
            </div>
            <div className="mb-2 font-mono text-2xl text-white">
              {stats.disk_gb}{" "}
              <span className="text-sm text-text-secondary">
                / {stats.disk_total_gb} GB
              </span>
            </div>
            <div className="w-full bg-bg-surface h-1.5 rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-500 bg-accent-orange"
                style={{ width: `${stats.disk}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* СЕКЦИЯ 2: ЗАЩИЩАЕМЫЕ САЙТЫ (WAF) */}
      <div className="pt-6 border-t border-border-glass">
        <div className="flex items-center justify-between mb-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-text-primary">
            <GlobeLock className="w-5 h-5 text-accent-blue" /> Protected Web
            Services (WAF)
          </h2>
          <button
            onClick={handleAddSite}
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg bg-accent-blue text-bg-deep hover:bg-accent-blue/80"
          >
            <Plus className="w-4 h-4" /> Add Site
          </button>
        </div>

        {sites.length === 0 ? (
          <div className="p-6 font-mono text-sm italic text-center border border-dashed rounded-xl border-border-glass text-text-secondary">
            No web services currently under protection.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sites.map((site) => (
              <div
                key={site.id}
                className="flex flex-col justify-between p-5 transition-all border bg-bg-deep border-border-glass hover:border-accent-blue/30 rounded-xl"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="pr-2 text-base font-bold text-white truncate">
                    {site.domain}
                  </h3>
                  <button
                    onClick={() => handleDeleteSite(site.id)}
                    className="transition-colors text-text-secondary hover:text-accent-red"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-accent-blue" />
                  <p className="font-mono text-xs text-text-secondary">
                    WAF:{" "}
                    <span className="font-bold text-accent-blue">ACTIVE</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ==========================================
// ВКЛАДКА: АУДИТ ЛОГОВ
// ==========================================
const AuditTab = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLogs = () => {
    fetch("http://127.0.0.1:8000/api/auth/audit")
      .then((res) => {
        if (!res.ok) throw new Error("No audit endpoint");
        return res.json();
      })
      .then((data) => {
        setLogs(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Audit fetch error:", err);
        setLogs([]);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-6 border-b border-border-glass bg-bg-surface/30">
        <div>
          <h2 className="text-lg font-bold text-text-primary">
            Administrative Audit
          </h2>
          <p className="mt-1 text-xs text-text-secondary">
            Chronological history of operator authentications
          </p>
        </div>
        <button
          onClick={fetchLogs}
          className="p-2 border rounded-lg border-border-glass text-text-secondary hover:text-white hover:bg-bg-deep"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="p-6 overflow-x-auto">
        {isLoading ? (
          <div className="text-text-secondary">
            <RefreshCw className="inline mr-2 animate-spin" /> Loading audit
            history...
          </div>
        ) : logs.length === 0 ? (
          <div className="p-10 italic text-center border border-dashed rounded-xl border-border-glass text-text-secondary">
            No audit logs recorded yet. Waiting for logins.
          </div>
        ) : (
          <table className="w-full font-mono text-sm text-left">
            <thead className="text-xs uppercase border-b text-text-secondary border-border-glass">
              <tr>
                <th className="px-2 pb-3">Time</th>
                <th className="px-2 pb-3">Operator / Email</th>
                <th className="px-2 pb-3">Event</th>
                <th className="px-2 pb-3">Source IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-glass/50">
              {logs.map((log) => (
                <tr
                  key={log.id}
                  className="transition-colors hover:bg-bg-deep/50"
                >
                  <td className="px-2 py-4 text-text-secondary">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(log.timestamp).toLocaleTimeString("ru-RU", {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </div>
                  </td>
                  <td className="px-2 py-4 font-bold text-white">
                    {log.user_email}
                  </td>
                  <td className="px-2 py-4">
                    <div className="flex items-center gap-2">
                      {log.status === "SUCCESS" ? (
                        <CheckCircle2 className="w-4 h-4 text-accent-green" />
                      ) : (
                        <XCircle className="w-4 h-4 text-accent-red" />
                      )}
                      <span
                        className={
                          log.status === "SUCCESS"
                            ? "text-accent-green"
                            : "text-accent-red"
                        }
                      >
                        {log.action}
                      </span>
                    </div>
                  </td>
                  <td className="px-2 py-4 text-text-secondary">
                    {log.ip_address}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
