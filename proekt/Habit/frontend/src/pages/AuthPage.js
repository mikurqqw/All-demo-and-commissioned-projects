// frontend/src/pages/AuthPage.js
import React, { useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { useAuth } from "../contexts/AuthContext";

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const { t } = useLanguage();
  const { login, register } = useAuth();

  // Состояния для формы
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (isLogin) {
      const result = await login(phone, password);
      if (!result.success) setErrorMsg(result.error);
    } else {
      const result = await register(username, phone, password);
      if (!result.success) setErrorMsg(result.error);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setErrorMsg("");
    setUsername("");
    setPhone("");
    setPassword("");
  };

  return (
    <div className="d-flex align-items-center justify-content-center vh-100">
      <div className="custom-card" style={{ width: "100%", maxWidth: "400px" }}>
        <h3
          className="text-center mb-4"
          style={{ color: "var(--text-main)", fontWeight: "bold" }}
        >
          {isLogin ? t("login") : t("register")}
        </h3>

        {errorMsg && (
          <div
            className="alert alert-danger p-2 text-center"
            style={{ fontSize: "14px", borderRadius: "12px" }}
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="mb-3">
              <input
                type="text"
                className="form-control form-control-custom"
                placeholder={t("username")}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required={!isLogin}
              />
            </div>
          )}
          <div className="mb-3">
            <input
              type="text"
              className="form-control form-control-custom"
              placeholder={t("phone")}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <input
              type="password"
              className="form-control form-control-custom"
              placeholder={t("password")}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary-custom w-100 mb-3">
            {isLogin ? t("login") : t("register")}
          </button>
        </form>

        <div className="text-center">
          <span
            style={{
              color: "var(--text-muted)",
              cursor: "pointer",
              fontSize: "14px",
            }}
            onClick={toggleMode}
          >
            {isLogin ? t("no_account") : t("has_account")}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
