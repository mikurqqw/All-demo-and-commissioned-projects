import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useLanguage } from "../contexts/LanguageContext";
import { useAuth } from "../contexts/AuthContext";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Plus,
  Target,
} from "lucide-react";

const Calendar = () => {
  const { t } = useLanguage();
  const { token } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(null); // Выбранная дата (YYYY-MM-DD)

  const [goals, setGoals] = useState([]);

  // Стейты для формы новой цели
  const [goalTitle, setGoalTitle] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalUnit, setGoalUnit] = useState("");

  // Загружаем цели
  useEffect(() => {
    fetch("http://localhost:8000/goals/", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setGoals(Array.isArray(data) ? data : []))
      .catch((err) => console.error(err));
  }, [token]);

  const nextMonth = () =>
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1),
    );
  const prevMonth = () =>
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1),
    );

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const emptyDaysCount = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

  const daysArray = [];
  for (let i = 0; i < emptyDaysCount; i++) daysArray.push(null);
  for (let i = 1; i <= daysInMonth; i++) daysArray.push(i);

  const monthNames = [
    "Январь",
    "Февраль",
    "Март",
    "Апрель",
    "Май",
    "Июнь",
    "Июль",
    "Август",
    "Сентябрь",
    "Октябрь",
    "Ноябрь",
    "Декабрь",
  ];
  const weekDays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

  // Форматируем дату в YYYY-MM-DD
  const formatDate = (y, m, d) => {
    const mm = String(m + 1).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    return `${y}-${mm}-${dd}`;
  };

  const getTodayStr = () => {
    const today = new Date();
    return formatDate(today.getFullYear(), today.getMonth(), today.getDate());
  };

  const isToday = (day) => {
    return formatDate(year, month, day) === getTodayStr();
  };

  // Проверяем, есть ли дедлайн цели в этот день
  const getGoalsForDay = (dayStr) => {
    return goals.filter((g) => g.end_date === dayStr);
  };

  const handleDayClick = (day) => {
    if (day) {
      setSelectedDateStr(formatDate(year, month, day));
    }
  };

  // Добавление цели на выбранную дату
  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (!goalTitle.trim() || !goalTarget || !selectedDateStr) return;

    try {
      const response = await fetch("http://localhost:8000/goals/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: goalTitle,
          target: parseFloat(goalTarget),
          unit: goalUnit,
          current: 0,
          color: "#01B574", // Зеленый для целей из календаря
          start_date: getTodayStr(),
          end_date: selectedDateStr,
        }),
      });
      if (response.ok) {
        const data = await response.json();
        setGoals([...goals, data]);
        setGoalTitle("");
        setGoalTarget("");
        setGoalUnit("");
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ marginLeft: "130px", padding: "30px 40px", width: "100%" }}>
        <Header />

        <div className="row g-4 mt-2">
          {/* КАЛЕНДАРЬ */}
          <div className="col-12 col-xl-7">
            <div className="custom-card">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="d-flex align-items-center gap-2">
                  <CalendarIcon color="var(--primary-accent)" size={28} />
                  <h4
                    style={{
                      fontWeight: "bold",
                      color: "var(--text-main)",
                      margin: 0,
                    }}
                  >
                    {monthNames[month]} {year}
                  </h4>
                </div>

                <div className="d-flex gap-2">
                  <button
                    onClick={prevMonth}
                    className="btn"
                    style={{
                      background: "var(--bg-color)",
                      borderRadius: "12px",
                      border: "none",
                      color: "var(--text-main)",
                    }}
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    onClick={nextMonth}
                    className="btn"
                    style={{
                      background: "var(--bg-color)",
                      borderRadius: "12px",
                      border: "none",
                      color: "var(--text-main)",
                    }}
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, 1fr)",
                  gap: "10px",
                  textAlign: "center",
                  fontWeight: "bold",
                  color: "var(--text-muted)",
                  marginBottom: "15px",
                }}
              >
                {weekDays.map((wd) => (
                  <div key={wd}>{wd}</div>
                ))}
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, 1fr)",
                  gap: "10px",
                }}
              >
                {daysArray.map((day, index) => {
                  const dayStr = day ? formatDate(year, month, day) : null;
                  const dayGoals = dayStr ? getGoalsForDay(dayStr) : [];
                  const isSelected = selectedDateStr === dayStr;

                  return (
                    <div
                      key={index}
                      onClick={() => handleDayClick(day)}
                      style={{
                        height: "80px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        background: day
                          ? isSelected
                            ? "var(--primary-accent)"
                            : "var(--bg-color)"
                          : "transparent",
                        color: day
                          ? isSelected
                            ? "white"
                            : "var(--text-main)"
                          : "transparent",
                        borderRadius: "16px",
                        fontWeight: isToday(day) ? "bold" : "500",
                        fontSize: "18px",
                        border:
                          isToday(day) && !isSelected
                            ? "2px solid var(--primary-accent)"
                            : "none",
                        cursor: day ? "pointer" : "default",
                        transition: "var(--transition)",
                        position: "relative",
                      }}
                    >
                      {day}
                      {/* Точки-индикаторы, если в этот день дедлайн */}
                      {dayGoals.length > 0 && (
                        <div
                          style={{
                            display: "flex",
                            gap: "3px",
                            position: "absolute",
                            bottom: "10px",
                          }}
                        >
                          {dayGoals.slice(0, 3).map((_, i) => (
                            <div
                              key={i}
                              style={{
                                width: "6px",
                                height: "6px",
                                borderRadius: "50%",
                                backgroundColor: isSelected
                                  ? "white"
                                  : "var(--success-color)",
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ПАНЕЛЬ СОЗДАНИЯ ЦЕЛИ НА ДЕНЬ */}
          <div className="col-12 col-xl-5">
            {selectedDateStr ? (
              <div className="custom-card h-100">
                <h5 style={{ fontWeight: "bold", color: "var(--text-main)" }}>
                  Дата: {selectedDateStr}
                </h5>
                <p style={{ color: "var(--text-muted)" }}>
                  Дедлайны на этот день:
                </p>

                {/* Список целей на выбранный день */}
                <div className="mb-4 d-flex flex-column gap-2">
                  {getGoalsForDay(selectedDateStr).length === 0 ? (
                    <span
                      style={{ color: "var(--text-muted)", fontSize: "14px" }}
                    >
                      Нет целей.
                    </span>
                  ) : (
                    getGoalsForDay(selectedDateStr).map((g) => (
                      <div
                        key={g.id}
                        className="p-2"
                        style={{
                          background: "var(--bg-color)",
                          borderRadius: "12px",
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                        }}
                      >
                        <Target size={16} color={g.color} />
                        <span
                          style={{
                            color: "var(--text-main)",
                            fontWeight: "500",
                          }}
                        >
                          {g.title}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <hr
                  style={{ borderColor: "var(--text-muted)", opacity: 0.2 }}
                />

                {/* Форма добавления */}
                <h6
                  style={{
                    fontWeight: "bold",
                    color: "var(--text-main)",
                    marginTop: "20px",
                  }}
                >
                  Добавить цель до этого числа:
                </h6>
                <form
                  onSubmit={handleAddGoal}
                  className="d-flex flex-column gap-3 mt-3"
                >
                  <input
                    type="text"
                    className="form-control form-control-custom"
                    placeholder="Название цели..."
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                  />
                  <div className="d-flex gap-2">
                    <input
                      type="number"
                      step="any"
                      className="form-control form-control-custom w-50"
                      placeholder="Сколько?"
                      value={goalTarget}
                      onChange={(e) => setGoalTarget(e.target.value)}
                    />
                    <input
                      type="text"
                      className="form-control form-control-custom w-50"
                      placeholder="Ед. изм."
                      value={goalUnit}
                      onChange={(e) => setGoalUnit(e.target.value)}
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary-custom d-flex align-items-center justify-content-center gap-2"
                  >
                    <Plus size={18} /> Сохранить цель
                  </button>
                </form>
              </div>
            ) : (
              <div className="custom-card h-100 d-flex align-items-center justify-content-center text-center">
                <p style={{ color: "var(--text-muted)", fontSize: "16px" }}>
                  👆 Кликните на любой день в календаре, <br />
                  чтобы посмотреть или добавить дедлайн.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Calendar;
