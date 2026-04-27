import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Trash2 } from "lucide-react";

const HabitItem = ({
  id,
  title,
  initialDone = false,
  icon: Icon,
  onDelete,
}) => {
  const [isDone, setIsDone] = useState(initialDone);
  const { token } = useAuth();

  const handleToggle = async () => {
    const newValue = !isDone;
    setIsDone(newValue);

    try {
      const response = await fetch(`http://localhost:8000/habits/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ is_done: newValue }),
      });

      if (!response.ok) throw new Error("Ошибка обновления");
    } catch (error) {
      console.error(error);
      setIsDone(!newValue);
    }
  };

  return (
    <div
      className="d-flex justify-content-between align-items-center mt-3 p-3"
      style={{
        background: "var(--bg-color)",
        borderRadius: "16px",
        transition: "var(--transition)",
      }}
    >
      <div className="d-flex align-items-center gap-3">
        {Icon && (
          <div
            style={{
              color: isDone ? "var(--success-color)" : "var(--text-muted)",
            }}
          >
            <Icon size={20} />
          </div>
        )}
        <span
          style={{
            fontWeight: "600",
            color: isDone ? "var(--text-muted)" : "var(--text-main)",
            textDecoration: isDone ? "line-through" : "none",
            transition: "var(--transition)",
          }}
        >
          {title}
        </span>
      </div>

      <div className="d-flex align-items-center gap-3">
        {/* Кнопка удаления */}
        <Trash2
          size={18}
          style={{
            cursor: "pointer",
            color: "var(--danger-color)",
            opacity: 0.7,
          }}
          onClick={onDelete}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = 1)}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = 0.7)}
        />

        <label className="toggle-switch m-0">
          <input type="checkbox" checked={isDone} onChange={handleToggle} />
          <span className="slider"></span>
        </label>
      </div>
    </div>
  );
};

export default HabitItem;
