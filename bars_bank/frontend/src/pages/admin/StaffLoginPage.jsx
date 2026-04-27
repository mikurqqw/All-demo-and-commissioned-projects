import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ShieldCheck, Fingerprint, Lock } from "lucide-react";

export default function StaffLoginPage() {
  const navigate = useNavigate();

  // Проверяем статус СРАЗУ при запуске компонента
  const hasDoneHandshake =
    localStorage.getItem("staffHandshakeDone") === "true";

  const [isHandshaking, setIsHandshaking] = useState(!hasDoneHandshake);
  const [handshakeData, setHandshakeData] = useState(null);
  const [handshakeStep, setHandshakeStep] = useState(0);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Если хэндшейк еще не делали - запускаем его автоматически при заходе на страницу
    if (isHandshaking) {
      startHandshake();
    }
  }, []);

  const startHandshake = async () => {
    try {
      const hsRes = await axios.post(
        "http://127.0.0.1:8000/security/handshake",
        {
          user_agent: navigator.userAgent,
          resolution: `${window.innerWidth}x${window.innerHeight}`,
        },
      );

      setHandshakeData(hsRes.data.profile);
      setTimeout(() => setHandshakeStep(1), 800);
      setTimeout(() => setHandshakeStep(2), 1600);

      setTimeout(() => {
        setIsHandshaking(false);
        localStorage.setItem("staffHandshakeDone", "true");
      }, 3000);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Доступ заблокирован системой безопасности",
      );
      setIsHandshaking(false);
    }
  };

  const processSuccessLogin = (role, uname) => {
    localStorage.setItem("username", uname.toLowerCase());
    localStorage.setItem("role", role);
    if (role === "DIRECTOR") navigate("/director/dashboard");
    else if (role === "ADMIN") navigate("/admin/dashboard");
    else navigate("/user/dashboard");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!showOtp) {
      try {
        const loginRes = await axios.post("http://127.0.0.1:8000/staff/login", {
          username,
          password,
        });

        if (loginRes.data.status === "OTP_REQUIRED") {
          setShowOtp(true);
        } else if (loginRes.data.status === "SUCCESS") {
          processSuccessLogin(loginRes.data.role, username);
        }
      } catch (err) {
        setError(err.response?.data?.detail || "Ошибка идентификации");
      }
    } else {
      try {
        const res = await axios.post("http://127.0.0.1:8000/login/verify", {
          username,
          otp_code: otpCode,
        });

        if (res.data.status === "SUCCESS") {
          processSuccessLogin(res.data.role, username);
        }
      } catch (err) {
        setError(err.response?.data?.detail || "Неверный код");
      }
    }
  };

  if (isHandshaking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0d1b2a] p-4 font-sans">
        <div className="bg-[#0a111a] p-8 rounded-3xl w-full max-w-lg shadow-2xl border border-gray-800 animate-in fade-in zoom-in-95 duration-300">
          <div className="font-mono text-teal-400">
            <h2 className="text-2xl font-bold tracking-widest mb-8 animate-pulse">
              {">_"} SYSTEM HANDSHAKE
            </h2>
            <div className="space-y-6 text-sm min-h-[120px]">
              {handshakeStep >= 1 && (
                <div className="animate-in slide-in-from-left-4 fade-in duration-500">
                  <span className="text-teal-600">{"> "}</span>
                  Device Fingerprint:{" "}
                  <span className="text-white">
                    {handshakeData?.fingerprint}
                  </span>
                </div>
              )}
              {handshakeStep >= 2 && (
                <div className="animate-in slide-in-from-left-4 fade-in duration-500">
                  <span className="text-teal-600">{"> "}</span>
                  Trust Score:{" "}
                  <span className="text-white">
                    {handshakeData?.trust_score}/100
                  </span>
                </div>
              )}
            </div>
            <div className="flex justify-between items-center mt-12 pt-6 border-t border-gray-800/50 text-teal-600 px-6">
              <Fingerprint
                className={handshakeStep >= 1 ? "text-teal-400" : ""}
              />
              <ShieldCheck
                className={handshakeStep >= 2 ? "text-teal-400" : ""}
              />
              <Lock className="opacity-50" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d1b2a] p-4 font-sans">
      <div className="bg-white p-8 rounded-[32px] w-full max-w-md shadow-2xl transition-all">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-teal-500/20">
            <ShieldCheck className="text-white" size={32} />
          </div>
          <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">
            Terminal Login
          </h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
            Personnel Only
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {!showOtp ? (
            <>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 ml-2 uppercase">
                  Staff ID
                </label>
                <input
                  type="text"
                  placeholder="admin / director"
                  className="w-full bg-slate-50 p-4 rounded-2xl border border-slate-200 outline-none focus:border-teal-500 transition-all font-bold text-slate-800"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 ml-2 uppercase">
                  Security Key
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full bg-slate-50 p-4 rounded-2xl border border-slate-200 outline-none focus:border-teal-500 transition-all text-slate-800"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 text-center">
              <p className="text-xs font-black text-teal-600 mb-3 uppercase tracking-tighter">
                Введите 4-значный код из терминала
              </p>
              <input
                type="text"
                maxLength="4"
                placeholder="0000"
                className="w-full bg-slate-50 p-4 rounded-2xl border-2 border-teal-500 outline-none text-center text-3xl font-mono tracking-[0.5em] text-teal-700"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                autoFocus
                required
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-teal-600 transition-all shadow-lg active:scale-95 uppercase tracking-widest mt-6"
          >
            {showOtp ? "Verify Identity" : "Authorize"}
          </button>

          {error && (
            <p className="text-red-500 text-[11px] text-center font-bold bg-red-50 p-2 rounded-lg mt-4">
              {error}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
