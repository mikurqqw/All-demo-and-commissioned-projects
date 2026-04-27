import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import HabitItem from "../components/HabitItem";
import GoalCard from "../components/GoalCard";
import { CheckCircle, Plus } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { useAuth } from "../contexts/AuthContext";

const Dashboard = () => {
  const { t } = useLanguage();
  const { token, logout } = useAuth();

  const [habits, setHabits] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newHabitTitle, setNewHabitTitle] = useState("");
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalTarget, setNewGoalTarget] = useState("");
  const [newGoalUnit, setNewGoalUnit] = useState("");

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` };

    Promise.all([
      fetch("http://localhost:8000/habits/", { headers }).then((res) => {
        if (res.status === 401) {
          logout();
          return [];
        }
        return res.json();
      }),
      fetch("http://localhost:8000/goals/", { headers }).then((res) =>
        res.json(),
      ),
    ])
      .then(([habitsData, goalsData]) => {
        if (Array.isArray(habitsData)) setHabits(habitsData);
        if (Array.isArray(goalsData)) setGoals(goalsData);
        setLoading(false);
      })
      .catch((err) => console.error(err));
  }, [token, logout]);

  const handleAddHabit = async (e) => {
    e.preventDefault();
    if (!newHabitTitle.trim()) return;
    try {
      const response = await fetch("http://localhost:8000/habits/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: newHabitTitle, is_done: false }),
      });
      if (response.ok) {
        const data = await response.json();
        setHabits([...habits, data]);
        setNewHabitTitle("");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (!newGoalTitle.trim() || !newGoalTarget) return;
    try {
      const response = await fetch("http://localhost:8000/goals/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: newGoalTitle,
          target: parseFloat(newGoalTarget),
          unit: newGoalUnit,
          current: 0,
          color: "#4318FF",
        }),
      });
      if (response.ok) {
        const data = await response.json();
        setGoals([...goals, data]);
        setNewGoalTitle("");
        setNewGoalTarget("");
        setNewGoalUnit("");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteHabit = async (id) => {
    try {
      const res = await fetch(`http://localhost:8000/habits/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setHabits(habits.filter((h) => h.id !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteGoal = async (id) => {
    try {
      const res = await fetch(`http://localhost:8000/goals/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setGoals(goals.filter((g) => g.id !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const completedHabits = habits.filter((h) => h.is_done).length;
  const totalHabits = habits.length;

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ marginLeft: "130px", padding: "30px 40px", width: "100%" }}>
        <Header />
        <div className="row g-4 mt-2">
          <div className="col-12 col-xl-8 d-flex flex-column gap-4">
            <div className="custom-card">
              <h5
                style={{
                  fontWeight: "bold",
                  color: "var(--text-main)",
                  marginBottom: "16px",
                }}
              >
                {t("today_habits")}
              </h5>
              <form onSubmit={handleAddHabit} className="d-flex gap-2 mb-4">
                <input
                  type="text"
                  className="form-control form-control-custom"
                  placeholder={t("habit_placeholder")}
                  value={newHabitTitle}
                  onChange={(e) => setNewHabitTitle(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn btn-primary-custom d-flex align-items-center gap-2"
                >
                  <Plus size={18} /> {t("add_habit_btn")}
                </button>
              </form>
              {loading ? (
                <p style={{ color: "var(--text-muted)" }}>Загрузка...</p>
              ) : habits.length === 0 ? (
                <p style={{ color: "var(--text-muted)" }}>{t("no_habits")}</p>
              ) : (
                habits.map((habit) => (
                  <HabitItem
                    key={habit.id}
                    id={habit.id}
                    title={habit.title}
                    initialDone={habit.is_done}
                    icon={CheckCircle}
                    onDelete={() => handleDeleteHabit(habit.id)}
                  />
                ))
              )}
            </div>

            <div className="custom-card">
              <h5
                style={{
                  fontWeight: "bold",
                  color: "var(--text-main)",
                  marginBottom: "16px",
                }}
              >
                {t("goals_overview")}
              </h5>
              <form
                onSubmit={handleAddGoal}
                className="mb-4 d-flex flex-column gap-2"
              >
                <input
                  type="text"
                  className="form-control form-control-custom"
                  placeholder={t("goal_placeholder")}
                  value={newGoalTitle}
                  onChange={(e) => setNewGoalTitle(e.target.value)}
                />
                <div className="d-flex gap-2">
                  <input
                    type="number"
                    step="any"
                    className="form-control form-control-custom w-50"
                    placeholder={t("goal_target")}
                    value={newGoalTarget}
                    onChange={(e) => setNewGoalTarget(e.target.value)}
                  />
                  <input
                    type="text"
                    className="form-control form-control-custom w-50"
                    placeholder={t("goal_unit")}
                    value={newGoalUnit}
                    onChange={(e) => setNewGoalUnit(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="btn btn-primary-custom d-flex align-items-center justify-content-center gap-2"
                    style={{ whiteSpace: "nowrap" }}
                  >
                    <Plus size={18} /> {t("add_goal_btn")}
                  </button>
                </div>
              </form>
              {goals.length === 0 ? (
                <p style={{ color: "var(--text-muted)" }}>{t("no_goals")}</p>
              ) : (
                goals.map((goal) => (
                  <GoalCard
                    key={goal.id}
                    title={goal.title}
                    current={goal.current}
                    target={goal.target}
                    unit={goal.unit}
                    color={goal.color}
                    onDelete={() => handleDeleteGoal(goal.id)}
                  />
                ))
              )}
            </div>
          </div>

          <div className="col-12 col-xl-4 d-flex flex-column gap-4">
            <div className="custom-card">
              <h5 style={{ fontWeight: "bold", color: "var(--text-main)" }}>
                {t("quick_summary")}
              </h5>
              <div className="mt-4">
                <div
                  className="mb-4 p-3"
                  style={{
                    background: "var(--bg-color)",
                    borderRadius: "16px",
                  }}
                >
                  <span
                    style={{
                      color: "var(--text-muted)",
                      fontSize: "14px",
                      fontWeight: "500",
                    }}
                  >
                    {t("completed_habits")}
                  </span>
                  <h3
                    style={{
                      fontWeight: "bold",
                      margin: "5px 0 0 0",
                      color: "var(--text-main)",
                    }}
                  >
                    {completedHabits} / {totalHabits}
                  </h3>
                </div>
                <div
                  className="p-3"
                  style={{
                    background: "var(--bg-color)",
                    borderRadius: "16px",
                  }}
                >
                  <span
                    style={{
                      color: "var(--text-muted)",
                      fontSize: "14px",
                      fontWeight: "500",
                    }}
                  >
                    {t("current_streak")}
                  </span>
                  <h3
                    style={{
                      fontWeight: "bold",
                      margin: "5px 0 0 0",
                      color: "var(--danger-color)",
                    }}
                  >
                    7 {t("days")} <span className="fire-emoji">🔥</span>
                  </h3>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
