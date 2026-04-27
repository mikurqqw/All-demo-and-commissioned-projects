import React, { useState, useEffect } from "react";
import axios from "axios";
import { Bell, Plus, X, Settings, LogOut, Globe, Trash2 } from "lucide-react";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import AIChat from "../../components/AIChat";

const STOCKS = [
  { ticker: "AAPL", name: "Apple", price: 175.5, icon: "🍎" },
  { ticker: "TSLA", name: "Tesla", price: 202.1, icon: "🚗" },
  { ticker: "GOOGL", name: "Google", price: 140.2, icon: "🔍" },
  { ticker: "BTC", name: "Bitcoin", price: 65000.0, icon: "₿" },
];

const RATES = { USD: 1, KZT: 477.8, RUB: 77.62, CNY: 7.23 };
const SYMBOLS = { USD: "$", KZT: "₸", RUB: "₽", CNY: "¥" };

const QUANTUM_SECRET_SALT = "quantum_secret_salt_2026";

export default function UserDashboard() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const username = localStorage.getItem("username");

  const [userData, setUserData] = useState(null);
  const [currency, setCurrency] = useState("USD");

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);

  const [transferType, setTransferType] = useState("username");
  const [transferTo, setTransferTo] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [cardToDelete, setCardToDelete] = useState("");
  const [otpCode, setOtpCode] = useState("");

  useEffect(() => {
    if (!username) {
      navigate("/");
      return;
    }
    fetchData();
    const intervalId = setInterval(() => {
      fetchData();
    }, 5000);
    return () => clearInterval(intervalId);
  }, [username, navigate]);

  const fetchData = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/user/me", {
        headers: { "x-username": username },
      });
      setUserData(res.data);
      if (!editPhone) setEditPhone(res.data.phone);
    } catch (error) {
      if (error.response?.status === 401) handleLogout();
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const formatMoney = (usdAmount) =>
    `${SYMBOLS[currency]}${(usdAmount * RATES[currency]).toFixed(2)}`;

  const translateTxTitle = (title) => {
    if (i18n.language === "en") {
      if (title.includes("Пополнение")) return "Account Deposit";
      if (title.includes("Перевод"))
        return title.replace("Перевод", "Transfer");
      if (title.includes("Покупка"))
        return title.replace("Покупка акций", "Bought Stock");
      if (title.includes("В копилку"))
        return title.replace("В копилку", "To Goal");
      if (title.includes("Возврат из копилки"))
        return title.replace("Возврат из копилки", "Refund from Goal");
    }
    if (i18n.language === "kz") {
      if (title.includes("Пополнение")) return "Шотты толықтыру";
      if (title.includes("Перевод")) return title.replace("Перевод", "Аударым");
      if (title.includes("Покупка"))
        return title.replace("Покупка акций", "Акция сатып алу");
      if (title.includes("В копилку"))
        return title.replace("В копилку", "Мақсатқа");
      if (title.includes("Возврат из копилки"))
        return title.replace("Возврат из копилки", "Мақсаттан қайтару");
    }
    return title;
  };

  const saveSettings = async () => {
    try {
      await axios.post(
        "http://127.0.0.1:8000/user/update",
        { phone: editPhone },
        { headers: { "x-username": username } },
      );
      setShowSettingsModal(false);
      fetchData();
      alert("Настройки сохранены!");
    } catch (error) {
      alert("Ошибка сохранения");
    }
  };

  const handleDeposit = async () => {
    const amount = prompt(`Сумма пополнения (в USD):`);
    if (amount && !isNaN(amount)) {
      await axios.post(
        "http://127.0.0.1:8000/user/deposit",
        { amount: parseFloat(amount) },
        { headers: { "x-username": username } },
      );
      fetchData();
    }
  };

  const generateSignature = async (message) => {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest("SHA-512", msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  };

  const handleTransfer = async () => {
    if (!transferTo || !transferAmount) return alert("Заполните поля");
    try {
      const amountInUsd = parseFloat(transferAmount) / RATES[currency];

      // 🔥 ЖЕСТКОЕ ОКРУГЛЕНИЕ ДО 2 ЗНАКОВ (Синхронизация с Python)
      const formattedAmount = amountInUsd.toFixed(2);
      const payloadString = `${username}:${transferTo}:${formattedAmount}:${QUANTUM_SECRET_SALT}`;
      const digitalSignature = await generateSignature(payloadString);

      await axios.post(
        "http://127.0.0.1:8000/user/transfer",
        {
          transfer_type: transferType,
          to_account: transferTo,
          amount: parseFloat(formattedAmount), // Отправляем округленную сумму!
          signature: digitalSignature,
        },
        { headers: { "x-username": username } },
      );
      setTransferTo("");
      setTransferAmount("");
      fetchData();
      alert("Перевод отправлен и криптографически подтвержден!");
    } catch (error) {
      alert(error.response?.data?.detail || "Ошибка перевода");
    }
  };

  const handleInvest = async (stock) => {
    const amountInUsd = prompt(
      `Текущая цена ${stock.ticker}: $${stock.price}\nНа какую сумму купить (в USD)?`,
    );
    if (amountInUsd && !isNaN(amountInUsd)) {
      try {
        await axios.post(
          "http://127.0.0.1:8000/user/invest",
          { ticker: stock.ticker, amount: parseFloat(amountInUsd) },
          { headers: { "x-username": username } },
        );
        fetchData();
      } catch (error) {
        alert(error.response?.data?.detail || "Ошибка");
      }
    }
  };

  const handleAddGoal = async () => {
    const name = prompt("Название цели:");
    const target = prompt(`Сумма (в ${currency}):`);
    if (name && target && !isNaN(target)) {
      try {
        await axios.post(
          "http://127.0.0.1:8000/user/goal",
          { name, target: parseFloat(target) / RATES[currency] },
          { headers: { "x-username": username } },
        );
        fetchData();
      } catch (error) {
        alert(error.response?.data?.detail || "Ошибка");
      }
    }
  };

  const handleFundGoal = async (goalName) => {
    const amount = prompt(
      `На какую сумму пополнить цель "${goalName}" (в ${currency})?`,
    );
    if (amount && !isNaN(amount)) {
      try {
        await axios.post(
          "http://127.0.0.1:8000/user/goal/fund",
          { name: goalName, amount: parseFloat(amount) / RATES[currency] },
          { headers: { "x-username": username } },
        );
        fetchData();
      } catch (error) {
        alert(error.response?.data?.detail || "Ошибка");
      }
    }
  };

  const handleDeleteGoal = async (goalName) => {
    if (
      window.confirm(
        `Точно удалить цель "${goalName}"? Деньги вернутся на баланс.`,
      )
    ) {
      try {
        await axios.post(
          "http://127.0.0.1:8000/user/goal/delete",
          { name: goalName },
          { headers: { "x-username": username } },
        );
        fetchData();
      } catch (error) {
        alert(error.response?.data?.detail || "Ошибка");
      }
    }
  };

  const handleAddCard = async () => {
    try {
      await axios.post(
        "http://127.0.0.1:8000/user/card",
        {},
        { headers: { "x-username": username } },
      );
      fetchData();
    } catch (error) {
      alert(error.response?.data?.detail || "Ошибка");
    }
  };

  const requestCardDelete = async (cardId) => {
    await axios.post(
      "http://127.0.0.1:8000/user/card/delete/request",
      { card_id: cardId },
      { headers: { "x-username": username } },
    );
    setCardToDelete(cardId);
    setShowOtpModal(true);
  };

  const confirmCardDelete = async () => {
    try {
      await axios.post(
        "http://127.0.0.1:8000/user/card/delete/confirm",
        { card_id: cardToDelete, otp_code: otpCode },
        { headers: { "x-username": username } },
      );
      setShowOtpModal(false);
      setOtpCode("");
      fetchData();
    } catch (error) {
      alert("Неверный код");
    }
  };

  if (!userData)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f0fdfa] font-bold text-teal-700">
        Загрузка...
      </div>
    );

  let transferSum = 0,
    investSum = 0;
  userData.transactions.forEach((tx) => {
    if (tx.type === "expense") {
      if (tx.title.includes("Перевод")) transferSum += tx.amount;
      if (tx.title.includes("Покупка")) investSum += tx.amount;
    }
  });

  const pieData = [];
  if (transferSum > 0)
    pieData.push({ name: "Переводы", value: transferSum, color: "#2dd4bf" });
  if (investSum > 0)
    pieData.push({ name: "Инвестиции", value: investSum, color: "#fef08a" });
  if (pieData.length === 0)
    pieData.push({ name: "Нет расходов", value: 1, color: "#cbd5e1" });

  const incomeData = [
    { val: 0 },
    { val: userData.total_income * 0.5 },
    { val: userData.total_income },
  ];
  const spendingData = [
    { val: 0 },
    { val: userData.total_expense * 0.5 },
    { val: userData.total_expense },
  ];
  const unreadCount = userData.notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-[#f0fdfa] p-4 md:p-6 font-sans text-gray-800 transition-colors duration-300 relative">
      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999]">
          <div className="bg-white p-6 rounded-3xl shadow-2xl w-96 border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">
                {t("settings")}
              </h3>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">
                  Логин пользователя
                </label>
                <input
                  type="text"
                  value={username}
                  disabled
                  className="w-full p-3 rounded-xl bg-gray-100 text-gray-500 border-none outline-none opacity-80"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">
                  Телефон
                </label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full p-3 rounded-xl bg-gray-50 text-gray-900 border border-gray-200 outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>
            <button
              onClick={saveSettings}
              className="w-full mt-6 py-3 bg-teal-600 text-white rounded-xl font-bold hover:bg-teal-700 transition"
            >
              Сохранить
            </button>
          </div>
        </div>
      )}

      {/* OTP Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999]">
          <div className="bg-white p-6 rounded-3xl shadow-2xl w-96 border border-gray-100">
            <h3 className="text-lg font-bold mb-2 text-gray-900">
              СМС Подтверждение
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Код отправлен в терминал бэкенда Python.
            </p>
            <input
              type="text"
              placeholder="000000"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              className="w-full p-3 rounded-xl bg-gray-50 text-gray-900 border border-gray-200 outline-none text-center tracking-widest text-lg font-mono mb-4"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setShowOtpModal(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-800 rounded-xl hover:bg-gray-200 transition"
              >
                Отмена
              </button>
              <button
                onClick={confirmCardDelete}
                className="flex-1 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition"
              >
                Удалить
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <header className="flex justify-between items-center mb-6 bg-white p-3 px-5 rounded-2xl shadow-sm border border-gray-100 relative z-50 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center shadow-md">
            <span className="text-white font-bold text-xl">B</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900 hidden sm:block">
            Bars Bank
          </h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className="flex items-center bg-gray-50 border border-gray-200 px-2 py-1.5 rounded-xl">
            <Globe size={16} className="text-gray-500 mr-1 hidden sm:block" />
            <select
              onChange={(e) => i18n.changeLanguage(e.target.value)}
              value={i18n.language}
              className="bg-transparent text-xs sm:text-sm font-medium text-gray-700 outline-none cursor-pointer"
            >
              <option value="ru">RU</option>
              <option value="kz">KZ</option>
              <option value="en">EN</option>
            </select>
          </div>

          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="bg-gray-50 text-gray-700 border border-gray-200 rounded-xl px-2 py-1.5 text-xs sm:text-sm font-bold outline-none cursor-pointer"
          >
            <option value="USD">USD</option>
            <option value="KZT">KZT</option>
            <option value="RUB">RUB</option>
          </select>

          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfileMenu(false);
              }}
              className="p-2 bg-gray-50 rounded-xl border border-gray-200 hover:bg-gray-100 transition-colors relative"
            >
              <Bell size={18} className="text-gray-600" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>
              )}
            </button>
            {showNotifications && (
              <div className="absolute right-0 mt-4 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 z-[100] overflow-hidden">
                <div className="p-4 bg-gray-50 border-b border-gray-100 text-sm font-bold text-gray-900">
                  Уведомления
                </div>
                <div className="max-h-60 overflow-y-auto">
                  {userData.notifications.length === 0 ? (
                    <p className="p-4 text-sm text-gray-500 text-center">
                      Пусто
                    </p>
                  ) : (
                    userData.notifications.map((n, i) => (
                      <div
                        key={i}
                        className="p-4 text-sm border-b border-gray-50 text-gray-700"
                      >
                        {n.text}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <div
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 cursor-pointer bg-teal-50 p-1 pr-3 rounded-full border border-teal-100 hover:bg-teal-100 transition-colors"
            >
              <img
                src={`https://api.dicebear.com/7.x/initials/svg?seed=${username}&backgroundColor=0d9488`}
                alt="Profile"
                className="w-8 h-8 rounded-full"
              />
              <span className="font-bold text-sm hidden sm:block text-teal-800">
                {username}
              </span>
            </div>
            {showProfileMenu && (
              <div className="absolute right-0 mt-4 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 z-[100] overflow-hidden">
                <div className="p-4 border-b border-gray-100">
                  <p className="font-bold text-gray-900 text-lg">{username}</p>
                  <p className="text-xs text-gray-500">{userData.phone}</p>
                </div>
                <div className="p-2">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      setShowSettingsModal(true);
                    }}
                    className="w-full text-left px-3 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-xl flex items-center gap-3 transition"
                  >
                    <Settings size={18} /> {t("settings")}
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-3 text-sm text-red-600 hover:bg-red-50 rounded-xl flex items-center gap-3 font-bold mt-1 transition"
                  >
                    <LogOut size={18} /> {t("logout")}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* СЕТКА */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        {/* ЛЕВАЯ КОЛОНКА */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 transition-colors">
            <h2 className="font-bold text-lg mb-4 text-gray-900">
              {t("history")}
            </h2>
            <div className="space-y-4">
              {userData.transactions.length === 0 ? (
                <p className="text-sm text-gray-400">{t("no_tx")}</p>
              ) : (
                userData.transactions.slice(0, 5).map((tx, i) => (
                  <div key={i} className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-xl ${tx.type === "income" ? "bg-teal-50" : "bg-red-50"}`}
                      >
                        {tx.icon}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-gray-900 line-clamp-1">
                          {translateTxTitle(tx.title)}
                        </p>
                        <p className="text-xs text-gray-400">{tx.date}</p>
                      </div>
                    </div>
                    <span
                      className={`font-bold text-sm ${tx.type === "income" ? "text-teal-500" : "text-gray-900"}`}
                    >
                      {tx.type === "income" ? "+" : "-"}
                      {formatMoney(tx.amount)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex-1 transition-colors">
            <h2 className="font-bold text-lg mb-4 text-gray-900">
              {t("goals")}
            </h2>
            <div className="space-y-4 mb-6">
              {userData.goals.length === 0 ? (
                <p className="text-sm text-gray-400">Пусто</p>
              ) : (
                userData.goals.map((goal, idx) => {
                  const progress = Math.min(
                    (goal.current / goal.target) * 100,
                    100,
                  );
                  return (
                    <div
                      key={idx}
                      className="bg-gray-50 p-3 rounded-xl border border-gray-100 relative overflow-hidden"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">🎯</span>
                          <span className="font-bold text-sm text-gray-900">
                            {goal.name}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleFundGoal(goal.name)}
                            className="w-7 h-7 bg-teal-100 text-teal-700 hover:bg-teal-200 rounded-md flex items-center justify-center transition shadow-sm"
                            title="Пополнить"
                          >
                            <Plus size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteGoal(goal.name)}
                            className="w-7 h-7 bg-red-100 text-red-600 hover:bg-red-200 rounded-md flex items-center justify-center transition shadow-sm"
                            title="Удалить"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500 mb-1 mt-2">
                        <span>{formatMoney(goal.current)}</span>
                        <span>{formatMoney(goal.target)}</span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-teal-500 rounded-full transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            <button
              onClick={handleAddGoal}
              className="w-full py-3 bg-teal-600 text-white rounded-xl font-medium hover:bg-teal-700 transition shadow-sm"
            >
              {t("add_goal")}
            </button>
          </div>
        </div>

        {/* ЦЕНТРАЛЬНАЯ КОЛОНКА */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 transition-colors">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-gray-500 font-medium mb-1">
                  {t("main_balance")}
                </p>
                <h1 className="text-4xl font-bold text-gray-900 transition-all duration-300">
                  {formatMoney(userData.balance)}
                </h1>
              </div>
              <button
                onClick={handleDeposit}
                className="px-4 py-2 bg-teal-50 text-teal-700 border border-teal-100 rounded-xl font-bold text-sm flex items-center gap-1 hover:bg-teal-100 transition shadow-sm"
              >
                <Plus size={16} /> {t("top_up")}
              </button>
            </div>

            <div className="flex gap-4 overflow-x-auto pb-2">
              {userData.cards.map((card) => (
                <div
                  key={card.id}
                  className={`min-w-[220px] h-32 rounded-2xl p-4 text-white flex flex-col justify-between shadow-md relative overflow-hidden group ${card.theme === "dark" ? "bg-gradient-to-br from-gray-900 to-gray-700" : "bg-gradient-to-br from-teal-500 to-teal-700"}`}
                >
                  <button
                    onClick={() => requestCardDelete(card.id)}
                    className="absolute top-2 right-2 w-7 h-7 bg-black/30 hover:bg-red-500 rounded-full flex items-center justify-center text-white/80 hover:text-white transition-all z-20"
                  >
                    <X size={16} />
                  </button>
                  <p className="font-semibold relative z-10">Active</p>
                  <div className="relative z-10">
                    <p className="text-xs opacity-70">{card.type}</p>
                    <p className="font-mono text-sm tracking-widest">
                      **** {card.id.slice(-4)}
                    </p>
                  </div>
                </div>
              ))}
              {userData.cards.length < 3 && (
                <div
                  onClick={handleAddCard}
                  className="min-w-[100px] h-32 bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-gray-500 cursor-pointer hover:bg-gray-100 transition"
                >
                  <Plus size={24} className="mb-1" />
                  <span className="text-xs font-medium">
                    {t("create_card")}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 transition-colors">
              <p className="text-sm font-semibold mb-1 text-gray-900">
                {t("total_income")}
              </p>
              <h3 className="text-2xl font-bold mb-4 text-teal-600">
                +{formatMoney(userData.total_income)}
              </h3>
              <div className="h-16">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={incomeData}>
                    <Line
                      type="monotone"
                      dataKey="val"
                      stroke="#0d9488"
                      strokeWidth={3}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 transition-colors">
              <p className="text-sm font-semibold mb-1 text-gray-900">
                {t("total_expense")}
              </p>
              <h3 className="text-2xl font-bold mb-4 text-red-500">
                -{formatMoney(userData.total_expense)}
              </h3>
              <div className="h-16">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={spendingData}>
                    <Line
                      type="monotone"
                      dataKey="val"
                      stroke="#f87171"
                      strokeWidth={3}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex-1 transition-colors">
            <h2 className="font-bold text-lg mb-4 text-gray-900">
              {t("analytics")}
            </h2>
            <div className="flex items-center justify-between">
              <div className="w-40 h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((e, i) => (
                        <Cell key={i} fill={e.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-3 flex-1 ml-6">
                {pieData.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 text-sm font-medium text-gray-700"
                  >
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    ></span>
                    {item.name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ПРАВАЯ КОЛОНКА */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 transition-colors">
            <h2 className="font-bold text-lg mb-4 text-gray-900">
              {t("transfer")}
            </h2>
            <div className="space-y-4 mb-6">
              <select
                value={transferType}
                onChange={(e) => setTransferType(e.target.value)}
                className="w-full bg-gray-50 text-gray-900 p-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="username">Логин пользователя</option>
                <option value="phone">Номер телефона</option>
              </select>
              <input
                type="text"
                value={transferTo}
                onChange={(e) => setTransferTo(e.target.value)}
                placeholder="Реквизиты"
                className="w-full bg-gray-50 text-gray-900 p-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-teal-500"
              />
              <input
                type="number"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
                placeholder={`Сумма`}
                className="w-full bg-gray-50 text-gray-900 p-3 rounded-xl border border-gray-200 outline-none font-bold focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <button
              onClick={handleTransfer}
              className="w-full py-3 bg-teal-600 text-white rounded-xl font-bold hover:bg-teal-700 transition shadow-sm"
            >
              {t("send")}
            </button>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex-1 transition-colors">
            <h2 className="font-bold text-lg mb-4 text-gray-900">
              {t("investments")}
            </h2>
            <div className="space-y-3 mb-6 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
              {STOCKS.map((stock, idx) => (
                <div
                  key={idx}
                  onClick={() => handleInvest(stock)}
                  className="flex justify-between items-center bg-gray-50 p-3 rounded-xl cursor-pointer hover:bg-teal-50 transition border border-transparent"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{stock.icon}</span>
                    <span className="font-bold text-sm text-gray-900">
                      {stock.ticker}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {formatMoney(stock.price)}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-400 mb-2">Мой портфель</p>
              {userData.investments.length === 0 ? (
                <p className="text-sm text-gray-500">{t("portfolio_empty")}</p>
              ) : (
                userData.investments.map((inv, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center text-sm mb-1"
                  >
                    <span className="font-bold text-gray-900">
                      {inv.ticker}
                    </span>
                    <span className="text-teal-600">
                      {formatMoney(inv.invested)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <AIChat />
    </div>
  );
}
