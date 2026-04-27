import React from "react";
import { NavLink } from "react-router-dom";

const Sidebar = () => {
  return (
    <div
      className="d-flex flex-column flex-shrink-0 p-3"
      style={{
        width: "260px",
        height: "100vh",
        background: "var(--bg-card)",
        boxShadow: "var(--shadow)",
        position: "sticky",
        top: 0,
      }}
    >
      <div className="d-flex align-items-center mb-4 px-2">
        <div
          style={{
            width: "40px",
            height: "40px",
            background: "var(--color-primary)",
            borderRadius: "12px",
          }}
          className="me-2 d-flex align-items-center justify-content-center"
        >
          <i className="bi bi-book-half text-white fs-5"></i>
        </div>
        <span className="fs-5 fw-bold" style={{ color: "var(--text-primary)" }}>
          Teach Me
        </span>
      </div>

      <ul className="nav nav-pills flex-column mb-auto gap-2">
        <li className="nav-item">
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive ? "nav-link active fw-bold" : "nav-link text-secondary"
            }
          >
            <i className="bi bi-grid-1x2 me-2"></i> Главная
          </NavLink>
        </li>
        <li>
          <NavLink to="/tutors" className="nav-link text-secondary">
            <i className="bi bi-people me-2"></i> Репетиторы
          </NavLink>
        </li>
      </ul>
      <hr />
      <div className="px-2">
        <NavLink
          to="/auth"
          className="btn btn-light w-100 border text-start shadow-sm"
        >
          <i className="bi bi-box-arrow-in-right me-2"></i> Войти
        </NavLink>
      </div>
    </div>
  );
};

export default Sidebar;
