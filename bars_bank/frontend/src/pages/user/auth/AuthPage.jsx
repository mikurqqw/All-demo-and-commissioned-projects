import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { Fingerprint, ShieldCheck, Lock, ScanLine } from "lucide-react";
import ThemeLangSwitcher from "../../../components/ThemeLangSwitcher";
import { QRCodeSVG } from "qrcode.react";

let isHandshakeCompleted = false;

export default function AuthPage() {
  const { t } = useTranslation();
  const [isLogin, setIsLogin] = useState(true);
  const [showOtp, setShowOtp] = useState(false);
  const [require2FA, setRequire2FA] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const [isHandshaking, setIsHandshaking] = useState(false);
  const [handshakeData, setHandshakeData] = useState(null);
  const [handshakeStep, setHandshakeStep] = useState(0);

  const executeLoginRequest = async () => {
    try {
      // 🔥 ФИКС: Если это Директор или Админ, отправляем на спец. эндпоинт
      const isStaff = ["admin", "director"].includes(username.toLowerCase());
      const endpoint = isStaff
        ? "http://127.0.0.1:8000/staff/login"
        : "http://127.0.0.1:8000/login";

      const response = await axios.post(endpoint, {
        username: username,
        password: password,
        color_pin: "red-blue-green",
      });

      // 🔥 ФИКС: Обрабатываем мгновенный вход Директора
      if (response.data.status === "SUCCESS") {
        localStorage.setItem("role", response.data.role);
        localStorage.setItem("username", username.toLowerCase());

        if (response.data.role === "DIRECTOR") navigate("/director/dashboard");
        else if (response.data.role === "ADMIN") navigate("/admin/dashboard");
        else navigate("/user/dashboard");
      }
      // Если это юзер — запрашиваем СМС
      else if (response.data.status === "OTP_REQUIRED") {
        setShowOtp(true);
        if (response.data.require_2fa) {
          setRequire2FA(true);
        }
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.detail) {
        setError(err.response.data.detail);
      } else {
        setError("Ошибка соединения с сервером.");
      }
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");

    if (isLogin) {
      if (!showOtp) {
        if (!isHandshakeCompleted) {
          setIsHandshaking(true);
          setHandshakeStep(0);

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

            setTimeout(async () => {
              setIsHandshaking(false);
              isHandshakeCompleted = true;
              await executeLoginRequest();
            }, 3000);
          } catch (err) {
            setIsHandshaking(false);
            setError(
              err.response?.data?.detail ||
                "Доступ заблокирован системой безопасности",
            );
          }
        } else {
          await executeLoginRequest();
        }
      } else {
        try {
          const response = await axios.post(
            "http://127.0.0.1:8000/login/verify",
            {
              username: username,
              otp_code: otpCode,
              totp_code: require2FA ? totpCode : null,
            },
          );

          if (response.data.status === "SUCCESS") {
            localStorage.setItem("role", response.data.role);
            localStorage.setItem("username", username.toLowerCase());
            navigate("/user/dashboard");
          }
        } catch (err) {
          setError(err.response?.data?.detail || "Неверный код");
        }
      }
    } else {
      try {
        const response = await axios.post("http://127.0.0.1:8000/register", {
          username: username,
          phone: phone,
          password: password,
        });

        if (response.status === 200) {
          alert("Регистрация успешна! Теперь вы можете войти.");
          setIsLogin(true);
          setPassword("");
          setPhone("");
        }
      } catch (err) {
        setError(err.response?.data?.detail || "Ошибка регистрации");
      }
    }
  };

  const qrUri = `otpauth://totp/BarsBank:${username}?secret=JBSWY3DPEHPK3PXP&issuer=BarsBankQuantum`;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#f0fdfa] dark:bg-gray-900 transition-colors duration-300 relative">
      <div className="absolute top-4 right-4">
        <ThemeLangSwitcher />
      </div>

      {isHandshaking ? (
        <div className="bg-[#0a111a] p-8 rounded-[24px] w-full max-w-md shadow-2xl border border-gray-800 animate-in fade-in zoom-in-95 duration-300 relative z-10">
          <div className="font-mono text-teal-400">
            <h2 className="text-xl md:text-2xl font-bold tracking-widest mb-8 animate-pulse">
              {">_"} SECURE CONNECTION
            </h2>

            <div className="space-y-6 text-xs md:text-sm min-h-[120px]">
              {handshakeStep >= 1 && (
                <div className="animate-in slide-in-from-left-4 fade-in duration-500">
                  <span className="text-teal-600">{"> "}</span>
                  Verifying Device:{" "}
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

            <div className="flex justify-between items-center mt-12 pt-6 border-t border-gray-800/50 text-teal-600 px-4">
              <Fingerprint
                className={
                  handshakeStep >= 1
                    ? "text-teal-400 drop-shadow-[0_0_8px_rgba(45,212,191,0.5)]"
                    : ""
                }
              />
              <ShieldCheck
                className={
                  handshakeStep >= 2
                    ? "text-teal-400 drop-shadow-[0_0_8px_rgba(45,212,191,0.5)]"
                    : ""
                }
              />
              <Lock className="opacity-50" />
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-[24px] shadow-xl p-8 w-full max-w-md border border-gray-100 dark:border-gray-700 relative z-10 transition-colors duration-300">
          <div className="flex items-center justify-center mb-8">
            <div className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center mr-3 shadow-lg">
              <span className="text-white font-bold text-xl">B</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
              Bars Bank
            </h1>
          </div>

          <h2 className="text-xl font-semibold mb-6 text-center text-gray-700 dark:text-gray-200">
            {isLogin
              ? showOtp
                ? "Подтверждение"
                : t("login_title")
              : t("register_title")}
          </h2>

          {error && (
            <div className="mb-4 text-red-600 dark:text-red-400 text-sm font-medium text-center bg-red-50 dark:bg-red-900/30 p-3 rounded-xl border border-red-100 dark:border-red-800 animate-pulse">
              {error}
            </div>
          )}

          <form onSubmit={handleAuth}>
            {!showOtp ? (
              <>
                <div className="mb-4">
                  <label className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-1 block">
                    {t("username")}
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white py-2.5 px-4 focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                    placeholder="ivan"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>

                {!isLogin && (
                  <div className="mb-4">
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-1 block">
                      {t("phone")}
                    </label>
                    <input
                      type="tel"
                      className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white py-2.5 px-4 focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                      placeholder="+77XXXXXXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                )}

                <div className="mb-6">
                  <label className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-1 block">
                    {t("password")}
                  </label>
                  <input
                    type="password"
                    className="w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white py-2.5 px-4 focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </>
            ) : (
              <div className="mb-6 animate-in fade-in zoom-in duration-300">
                {require2FA && (
                  <div className="mb-6 flex flex-col items-center p-4 bg-teal-50 dark:bg-gray-900 rounded-xl border border-teal-100 dark:border-gray-700">
                    <div className="flex items-center gap-2 mb-3 text-teal-700 dark:text-teal-400 font-bold">
                      <ScanLine size={18} />
                      <span className="text-sm">Quantum 2FA Guard</span>
                    </div>
                    <div className="bg-white p-2 rounded-lg shadow-sm mb-3">
                      <QRCodeSVG value={qrUri} size={120} level={"H"} />
                    </div>
                    <p className="text-[10px] text-center text-gray-500 dark:text-gray-400 px-2">
                      Отсканируйте код в Google Authenticator или введите
                      проверочный код.
                    </p>
                    <input
                      type="text"
                      maxLength="6"
                      className="mt-3 w-3/4 rounded-lg border-2 border-teal-500 dark:bg-gray-800 dark:text-white py-2 px-3 outline-none text-center text-xl tracking-[0.3em] font-mono focus:ring-2 focus:ring-teal-500/50 transition-all"
                      placeholder="G-AUTH"
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value)}
                    />
                  </div>
                )}

                <label className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-2 block text-center">
                  Введите 4-значный код из СМС
                </label>
                <input
                  type="text"
                  maxLength="4"
                  className="w-full rounded-xl border-2 border-teal-500 dark:bg-gray-700 dark:text-white py-4 px-4 outline-none text-center text-3xl tracking-[0.5em] font-mono text-teal-600 focus:ring-4 focus:ring-teal-500/20 transition-all"
                  placeholder="0000"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  autoFocus
                  required
                />
                <p className="text-[10px] text-gray-400 text-center mt-3 uppercase tracking-widest">
                  Система мониторинга рисков активна
                </p>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-[#0d1b2a] hover:bg-teal-700 dark:bg-teal-600 dark:hover:bg-teal-500 text-white font-bold py-3.5 px-4 rounded-xl transition-all duration-300 shadow-lg transform active:scale-[0.98] uppercase tracking-wider"
            >
              {isLogin
                ? showOtp
                  ? "Подтвердить личность"
                  : t("login_btn")
                : t("register_btn")}
            </button>
          </form>

          <div className="mt-6 text-center border-t border-gray-100 dark:border-gray-700 pt-4">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setShowOtp(false);
                setError("");
              }}
              className="text-teal-600 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 text-sm font-bold transition-colors"
            >
              {isLogin ? t("no_account") : t("has_account")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
