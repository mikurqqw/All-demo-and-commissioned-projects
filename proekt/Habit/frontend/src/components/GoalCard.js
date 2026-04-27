import React from "react";
import { Trash2 } from "lucide-react";

const GoalCard = ({ title, current, target, unit, color, onDelete }) => {
  const progress = Math.min((current / target) * 100, 100);

  return (
    <div
      className="p-3 mt-3"
      style={{ background: "var(--bg-color)", borderRadius: "16px" }}
    >
      <div className="d-flex justify-content-between align-items-center mb-2">
        <span style={{ fontWeight: "600", color: "var(--text-main)" }}>
          {title}
        </span>

        <div className="d-flex align-items-center gap-3">
          <span
            style={{
              fontSize: "14px",
              color: "var(--text-muted)",
              fontWeight: "500",
            }}
          >
            {current} / {target} {unit}
          </span>
          <Trash2
            size={16}
            style={{
              cursor: "pointer",
              color: "var(--danger-color)",
              opacity: 0.7,
            }}
            onClick={onDelete}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = 1)}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = 0.7)}
          />
        </div>
      </div>

      <div
        style={{
          width: "100%",
          height: "8px",
          backgroundColor: "var(--card-bg)",
          borderRadius: "10px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            backgroundColor: color || "var(--primary-accent)",
            borderRadius: "10px",
            transition: "width 0.5s ease-in-out",
          }}
        ></div>
      </div>
    </div>
  );
};

export default GoalCard;
