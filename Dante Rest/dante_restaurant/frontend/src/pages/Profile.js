import React, { useState, useEffect } from "react";
import {
  Container,
  Card,
  ListGroup,
  Badge,
  Form,
  Button,
  Row,
  Col,
} from "react-bootstrap";
import { FaUserCircle, FaHistory, FaSignOutAlt } from "react-icons/fa";
import axios from "axios";
import { useTheme } from "../contexts/ThemeContext";

const Profile = () => {
  const { darkMode } = useTheme();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));
  const [isRegister, setIsRegister] = useState(false);
  const [bookings, setBookings] = useState([]); // Состояние для истории
  const [formData, setFormData] = useState({
    username: "",
    phone: "",
    password: "",
  });

  // Загрузка истории бронирований
  useEffect(() => {
    if (user) {
      axios
        .get(`http://127.0.0.1:8000/user/${user.id}/bookings`)
        .then((res) => setBookings(res.data))
        .catch((err) => console.error("Ошибка загрузки истории:", err));
    }
  }, [user]);

  const handleAuth = async (e) => {
    e.preventDefault();
    const path = isRegister ? "register" : "login";
    try {
      const res = await axios.post(`http://127.0.0.1:8000/${path}`, null, {
        params: formData,
      });
      const userData = res.data.user;
      localStorage.setItem("user", JSON.stringify(userData));
      setUser(userData);
    } catch (err) {
      alert(err.response?.data?.detail || "Ошибка доступа");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  if (!user) {
    return (
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col md={5}>
            <Card
              className={`p-4 border-0 shadow ${darkMode ? "bg-dark text-white shadow-lg" : "bg-white"}`}
              style={{ borderRadius: "20px" }}
            >
              <h3 className="text-center mb-4">
                {isRegister ? "Регистрация" : "Вход в DANTE"}
              </h3>
              <Form onSubmit={handleAuth}>
                <Form.Group className="mb-3">
                  <Form.Control
                    className={`${darkMode ? "bg-secondary text-white border-0 shadow-none" : "bg-light"}`}
                    placeholder="Логин"
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                  />
                </Form.Group>
                {isRegister && (
                  <Form.Group className="mb-3">
                    <Form.Control
                      className={`${darkMode ? "bg-secondary text-white border-0 shadow-none" : "bg-light"}`}
                      placeholder="Телефон"
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                    />
                  </Form.Group>
                )}
                <Form.Group className="mb-3">
                  <Form.Control
                    type="password"
                    className={`${darkMode ? "bg-secondary text-white border-0 shadow-none" : "bg-light"}`}
                    placeholder="Пароль"
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                  />
                </Form.Group>
                <Button
                  variant="primary"
                  type="submit"
                  className="w-100 rounded-pill py-2 fw-bold"
                >
                  {isRegister ? "Создать аккаунт" : "Войти"}
                </Button>
              </Form>
              <Button
                variant="link"
                className={`mt-2 text-decoration-none ${darkMode ? "text-light opacity-75" : ""}`}
                onClick={() => setIsRegister(!isRegister)}
              >
                {isRegister
                  ? "Уже есть аккаунт? Войти"
                  : "Нет аккаунта? Регистрация"}
              </Button>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <div
        className={`p-5 text-center mb-4 shadow-sm ${darkMode ? "bg-dark text-white border border-secondary" : "bg-white"}`}
        style={{ borderRadius: "20px" }}
      >
        <FaUserCircle size={80} className="text-primary mb-3" />
        <h3 className="fw-bold">{user.username}</h3>
        <p className={darkMode ? "text-light opacity-75" : "text-muted"}>
          ID: {user.id} | {user.is_admin ? "Администратор" : "Постоянный гость"}
        </p>
        <Button
          variant="outline-danger"
          size="sm"
          onClick={handleLogout}
          className="rounded-pill px-4"
        >
          <FaSignOutAlt className="me-2" /> Выйти
        </Button>
      </div>

      <Card
        className={`border-0 shadow-sm ${darkMode ? "bg-dark text-white border border-secondary" : "bg-white"}`}
        style={{ borderRadius: "20px" }}
      >
        <Card.Header
          className={`bg-transparent border-bottom ${darkMode ? "border-secondary text-primary" : "text-primary"} fw-bold`}
        >
          <FaHistory className="me-2" /> История бронирований
        </Card.Header>
        <ListGroup variant="flush">
          {bookings.length > 0 ? (
            bookings.map((b, index) => (
              <ListGroup.Item
                key={index}
                className={`bg-transparent d-flex justify-content-between align-items-center ${darkMode ? "text-white border-secondary" : ""}`}
              >
                <div>
                  <strong>Стол №{b.table_number}</strong>
                  <div className="small opacity-75">Статус: Активно</div>
                </div>
                <Badge bg="success">Забронировано</Badge>
              </ListGroup.Item>
            ))
          ) : (
            <ListGroup.Item
              className={`bg-transparent ${darkMode ? "text-white" : ""}`}
            >
              История пуста. Забронируйте свой первый столик!
            </ListGroup.Item>
          )}
        </ListGroup>
      </Card>
    </Container>
  );
};

export default Profile;
