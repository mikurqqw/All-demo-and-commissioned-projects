import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Badge } from "react-bootstrap";
import axios from "axios";
import { useI18n } from "../contexts/I18nContext";
import { useTheme } from "../contexts/ThemeContext";

const Menu = () => {
  const [items, setItems] = useState([]);
  const { currency, rates, lang } = useI18n();
  const { darkMode } = useTheme();

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/menu")
      .then((res) => setItems(res.data))
      .catch((err) => console.error("Ошибка загрузки меню:", err));
  }, []);

  // Теперь показывает центы (0.44 USD вместо 0)
  const convert = (price) => {
    if (!price) return "0.00 " + currency;
    const rate = rates[currency] || 1;
    const result = price * rate;
    // Используем 2 знака после запятой для всех валют, кроме KZT
    return currency === "KZT"
      ? Math.round(result) + " KZT"
      : result.toFixed(2) + " " + currency;
  };

  const titles = {
    RU: "Наше Меню",
    EN: "Our Menu",
    KK: "Біздің Мәзіріміз",
  };

  return (
    <Container className="py-5">
      <h2
        className="text-center mb-5 fw-bold"
        style={{ color: "var(--primary-color)" }}
      >
        {titles[lang] || titles.RU}
      </h2>
      <Row>
        {items.length === 0 ? (
          <Col className="text-center">Пока тут пусто...</Col>
        ) : (
          items.map((item) => (
            <Col md={4} key={item.id} className="mb-4">
              <Card
                // darkMode ? "bg-dark text-white" делает карточку черной
                className={`h-100 shadow-sm border-0 ${darkMode ? "bg-dark text-white border-secondary" : "bg-white"}`}
                style={{
                  borderRadius: "15px",
                  overflow: "hidden",
                  border: darkMode ? "1px solid #444" : "none",
                }}
              >
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <Card.Title className="fw-bold m-0">{item.name}</Card.Title>
                    <Badge bg="primary">{item.category}</Badge>
                  </div>
                  <Card.Text
                    className={
                      darkMode ? "text-light opacity-75" : "text-muted"
                    }
                  >
                    Изысканное блюдо из нашего ресторана
                  </Card.Text>
                  <h5 className="fw-bold mt-auto" style={{ color: "#a166ff" }}>
                    {convert(item.price_kzt)}
                  </h5>
                </Card.Body>
              </Card>
            </Col>
          ))
        )}
      </Row>
    </Container>
  );
};

export default Menu;
