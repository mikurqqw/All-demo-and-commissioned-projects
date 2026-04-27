import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useLanguage } from "../contexts/LanguageContext";
import { useAuth } from "../contexts/AuthContext";
import { User, Phone, Save, CheckCircle } from "lucide-react";

const Settings = () => {
  const { t } = useLanguage();
  const { user, updateProfile } = useAuth();

  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [saved, setSaved] = useState(false);

  // Когда данные юзера загрузятся, вставляем их в инпуты
  useEffect(() => {
    if (user) {
      setUsername(user.username || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaved(false);
    const result = await updateProfile(username, phone);
    if (result.success) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000); // Прячем галочку через 3 сек
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ marginLeft: "130px", padding: "30px 40px", width: "100%" }}>
        <Header />

        <div className="row mt-4 g-4">
          <div className="col-12 col-xl-6">
            <div className="custom-card">
              <h4
                style={{
                  fontWeight: "bold",
                  color: "var(--text-main)",
                  marginBottom: "24px",
                }}
              >
                {t("profile_settings")}
              </h4>

              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label
                    style={{
                      color: "var(--text-muted)",
                      fontWeight: "500",
                      marginBottom: "8px",
                      display: "block",
                    }}
                  >
                    {t("username")}
                  </label>
                  <div
                    className="d-flex align-items-center"
                    style={{
                      background: "var(--bg-color)",
                      borderRadius: "12px",
                      padding: "0 15px",
                    }}
                  >
                    <User size={18} color="var(--primary-accent)" />
                    <input
                      type="text"
                      className="form-control"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      style={{
                        border: "none",
                        background: "transparent",
                        boxShadow: "none",
                        color: "var(--text-main)",
                        padding: "12px",
                      }}
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label
                    style={{
                      color: "var(--text-muted)",
                      fontWeight: "500",
                      marginBottom: "8px",
                      display: "block",
                    }}
                  >
                    {t("phone")}
                  </label>
                  <div
                    className="d-flex align-items-center"
                    style={{
                      background: "var(--bg-color)",
                      borderRadius: "12px",
                      padding: "0 15px",
                    }}
                  >
                    <Phone size={18} color="var(--primary-accent)" />
                    <input
                      type="text"
                      className="form-control"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      style={{
                        border: "none",
                        background: "transparent",
                        boxShadow: "none",
                        color: "var(--text-main)",
                        padding: "12px",
                      }}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary-custom d-flex align-items-center justify-content-center gap-2 w-100 py-2"
                >
                  {saved ? <CheckCircle size={20} /> : <Save size={20} />}
                  {saved ? t("saved_successfully") : t("save_changes")}
                </button>
              </form>
            </div>
          </div>

          <div className="col-12 col-xl-6">
            <div className="custom-card h-100">
              <h5
                style={{
                  fontWeight: "bold",
                  color: "var(--text-main)",
                  marginBottom: "16px",
                }}
              >
                Дополнительно
              </h5>
              <p style={{ color: "var(--text-muted)", fontSize: "15px" }}>
                <strong>{t("theme")}:</strong> Переключатель темы находится в
                верхнем правом углу экрана (иконка луны/солнца).
              </p>
              <p style={{ color: "var(--text-muted)", fontSize: "15px" }}>
                <strong>{t("language")}:</strong> Выбор языка также доступен в
                верхней панели на любой странице приложения.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
