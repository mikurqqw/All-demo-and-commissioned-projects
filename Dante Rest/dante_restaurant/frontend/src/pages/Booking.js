import React, { useState, useEffect } from "react";
import { Container, Row, Col, Button } from "react-bootstrap";
import { useI18n } from "../contexts/I18nContext";
import { useTheme } from "../contexts/ThemeContext"; // Добавили тему
import axios from "axios";

const Booking = () => {
  const { currency, rates, lang } = useI18n();
  const { darkMode } = useTheme();
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);

  // Получаем данные пользователя из localStorage
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/tables")
      .then((res) => setTables(res.data))
      .catch((err) => console.error("Ошибка загрузки столов:", err));
  }, []);

  const convert = (p) => {
    const res = p * rates[currency];
    return currency === "KZT"
      ? Math.round(res) + " KZT"
      : res.toFixed(2) + " " + currency;
  };

  const handleConfirm = () => {
    if (!selectedTable) return;

    if (!user) {
      alert(
        lang === "RU" ? "Пожалуйста, войдите в профиль!" : "Профильге кіріңіз!",
      );
      return;
    }

    // Отправляем table_id и user_id
    axios
      .post(
        `http://127.0.0.1:8000/bookings?table_id=${selectedTable.id}&user_id=${user.id}`,
      )
      .then(() => {
        alert(lang === "RU" ? "Успешно забронировано!" : "Сәтті брондалды!");
        window.location.reload();
      })
      .catch((err) =>
        alert("Ошибка при бронировании: " + err.response.data.detail),
      );
  };

  return (
    <Container className="py-5 text-center">
      <h2 className="text-purple fw-bold mb-4">
        {lang === "RU" ? "Выберите столик" : "Үстел таңдаңыз"}
      </h2>

      <div
        className={`p-5 mb-5 mx-auto shadow-sm ${darkMode ? "bg-dark border border-secondary" : "bg-white"}`}
        style={{ maxWidth: "800px", borderRadius: "25px" }}
      >
        <Row className="justify-content-center">
          {tables.map((table) => (
            <Col xs={6} md={3} key={table.id} className="mb-4">
              <Button
                variant={
                  table.is_occupied
                    ? "secondary"
                    : selectedTable?.id === table.id
                      ? "primary"
                      : "outline-primary"
                }
                disabled={table.is_occupied}
                className={`w-100 p-3 border-2 rounded-4 ${darkMode ? "text-white" : ""}`}
                onClick={() => setSelectedTable(table)}
              >
                <div className="fw-bold fs-5">№{table.number}</div>
                <small>{convert(table.price_kzt)}</small>
              </Button>
            </Col>
          ))}
        </Row>
      </div>

      {selectedTable && (
        <div
          className={`p-4 shadow-lg animate-fade-in ${darkMode ? "bg-dark border border-primary text-white" : "bg-white"}`}
          style={{ maxWidth: "400px", margin: "0 auto", borderRadius: "20px" }}
        >
          <h4>
            {lang === "RU"
              ? `Стол №${selectedTable.number}`
              : `№${selectedTable.number} үстел`}
          </h4>
          <p className="small opacity-75">
            {lang === "RU" ? "Сумма к оплате:" : "Төлем сомасы:"}{" "}
            {convert(selectedTable.price_kzt)}
          </p>
          <Button
            onClick={handleConfirm}
            className="bg-purple text-white w-100 rounded-pill py-2 fw-bold"
            style={{ backgroundColor: "#6f42c1", border: "none" }}
          >
            {lang === "RU" ? "Подтвердить бронь" : "Брондауды растау"}
          </Button>
        </div>
      )}
    </Container>
  );
};

export default Booking;
