import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import GoalCard from "../components/GoalCard";
import { useAuth } from "../contexts/AuthContext";
import { Target } from "lucide-react";

const Goals = () => {
  const { token } = useAuth();
  const [goals, setGoals] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8000/goals/", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setGoals(Array.isArray(data) ? data : []))
      .catch((err) => console.error(err));
  }, [token]);

  // Функция добавления прогресса (+1 к цели)
  const addProgress = async (goal) => {
    const newCurrent = goal.current + 1;
    if (newCurrent > goal.target) return; // Не больше максимума

    try {
      const res = await fetch(`http://localhost:8000/goals/${goal.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ current: newCurrent }),
      });
      if (res.ok) {
        setGoals(
          goals.map((g) =>
            g.id === goal.id ? { ...g, current: newCurrent } : g,
          ),
        );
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
        <div className="custom-card mt-4">
          <div className="d-flex align-items-center gap-2 mb-4">
            <Target color="var(--primary-accent)" size={28} />
            <h4
              style={{
                fontWeight: "bold",
                color: "var(--text-main)",
                margin: 0,
              }}
            >
              Мои Цели (Управление)
            </h4>
          </div>

          <div className="row g-4">
            {goals.map((goal) => (
              <div className="col-12 col-md-6 col-xl-4" key={goal.id}>
                <GoalCard
                  title={goal.title}
                  current={goal.current}
                  target={goal.target}
                  unit={goal.unit}
                  color={goal.color}
                />
                <button
                  onClick={() => addProgress(goal)}
                  disabled={goal.current >= goal.target}
                  className="btn btn-primary-custom w-100 mt-2"
                  style={{ opacity: goal.current >= goal.target ? 0.5 : 1 }}
                >
                  {goal.current >= goal.target
                    ? "Цель достигнута 🏆"
                    : `+1 ${goal.unit} к прогрессу`}
                </button>
              </div>
            ))}
            {goals.length === 0 && (
              <p style={{ color: "var(--text-muted)" }}>
                Целей пока нет. Добавьте их на главной странице!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Goals;
