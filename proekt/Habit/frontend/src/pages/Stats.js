import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useAuth } from "../contexts/AuthContext";
import { Activity, CheckCircle, Target } from "lucide-react";

const Stats = () => {
  const { token } = useAuth();
  const [stats, setStats] = useState({
    habits: 0,
    doneHabits: 0,
    goals: 0,
    completedGoals: 0,
  });

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` };
    Promise.all([
      fetch("http://localhost:8000/habits/", { headers }).then((res) =>
        res.json(),
      ),
      fetch("http://localhost:8000/goals/", { headers }).then((res) =>
        res.json(),
      ),
    ])
      .then(([habits, goals]) => {
        setStats({
          habits: habits.length || 0,
          doneHabits: habits.filter((h) => h.is_done).length || 0,
          goals: goals.length || 0,
          completedGoals:
            goals.filter((g) => g.current >= g.target).length || 0,
        });
      })
      .catch((err) => console.error(err));
  }, [token]);

  const habitPercent =
    stats.habits === 0
      ? 0
      : Math.round((stats.doneHabits / stats.habits) * 100);

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ marginLeft: "130px", padding: "30px 40px", width: "100%" }}>
        <Header />
        <div className="row g-4 mt-2">
          <div className="col-12 col-md-4">
            <div className="custom-card text-center py-5">
              <Activity
                size={40}
                color="var(--primary-accent)"
                className="mb-3"
              />
              <h1
                style={{
                  color: "var(--text-main)",
                  fontWeight: "bold",
                  fontSize: "48px",
                  margin: 0,
                }}
              >
                {habitPercent}%
              </h1>
              <p style={{ color: "var(--text-muted)" }}>
                Успеваемость по привычкам
              </p>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="custom-card text-center py-5">
              <CheckCircle
                size={40}
                color="var(--success-color)"
                className="mb-3"
              />
              <h1
                style={{
                  color: "var(--text-main)",
                  fontWeight: "bold",
                  fontSize: "48px",
                  margin: 0,
                }}
              >
                {stats.doneHabits} / {stats.habits}
              </h1>
              <p style={{ color: "var(--text-muted)" }}>Привычек выполнено</p>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <div className="custom-card text-center py-5">
              <Target size={40} color="#FF8A65" className="mb-3" />
              <h1
                style={{
                  color: "var(--text-main)",
                  fontWeight: "bold",
                  fontSize: "48px",
                  margin: 0,
                }}
              >
                {stats.completedGoals} / {stats.goals}
              </h1>
              <p style={{ color: "var(--text-muted)" }}>
                Целей полностью достигнуто
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stats;
