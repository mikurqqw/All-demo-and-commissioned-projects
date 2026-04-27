import { useState } from "react";
import { ShieldAlert, Loader2 } from "lucide-react";

export const Login = ({ onLogin }: { onLogin?: () => void }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // Отправляем JSON, так как мы переписали бэкенд под LoginRequest
      const res = await fetch("http://127.0.0.1:8000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        // ЗАЩИТА ОТ ПАДЕНИЯ REACT: Извлекаем из ошибки только текст!
        if (data.detail && typeof data.detail === "string") {
          setError(data.detail);
        } else if (data.detail && Array.isArray(data.detail)) {
          // Если это 422 ошибка от FastAPI, берем сообщение из массива
          setError(data.detail[0]?.msg || "Invalid input format");
        } else {
          setError("Access denied. Please check your credentials.");
        }
        setIsLoading(false);
        return;
      }

      // Если логин успешен
      localStorage.setItem("token", data.access_token);
      if (onLogin) {
        onLogin();
      } else {
        window.location.href = "/dashboard";
      }
    } catch (err) {
      setError("Server is unreachable. Please ensure the backend is running.");
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#02050A] selection:bg-accent-blue/30 text-white">
      <div className="w-full max-w-md p-8 duration-500 border shadow-2xl bg-bg-surface border-border-glass rounded-2xl animate-in fade-in slide-in-from-bottom-4">
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center w-16 h-16 mb-4 border rounded-2xl bg-bg-deep border-accent-blue/30 shadow-[0_0_30px_rgba(0,212,255,0.15)]">
            <ShieldAlert className="w-8 h-8 text-accent-blue" />
          </div>
          <h1 className="text-2xl font-bold tracking-widest uppercase font-orbitron">
            SIEM<span className="text-accent-blue">CORE</span>
          </h1>
          <p className="mt-2 font-mono text-sm text-text-secondary">
            Restricted Access
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="p-3 text-sm font-bold text-center border rounded-lg bg-accent-red/10 border-accent-red/20 text-accent-red">
              {/* Выводим строго строку */}
              {String(error)}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold tracking-wider uppercase text-text-secondary">
              Operator Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 text-white transition-colors border rounded-lg outline-none bg-bg-deep border-border-glass focus:border-accent-blue focus:bg-bg-surface"
              placeholder="admin@siem.local"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold tracking-wider uppercase text-text-secondary">
              Access Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 text-white transition-colors border rounded-lg outline-none bg-bg-deep border-border-glass focus:border-accent-blue focus:bg-bg-surface"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center justify-center w-full gap-2 py-3 mt-4 text-sm font-bold tracking-wider uppercase transition-all border rounded-lg bg-accent-blue/10 border-accent-blue text-accent-blue hover:bg-accent-blue hover:text-bg-deep disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Authenticating...
              </>
            ) : (
              "Initialize Session"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
