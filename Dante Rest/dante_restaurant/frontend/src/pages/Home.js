import React from "react";
import { Container, Row, Col, Button, Card } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useI18n } from "../contexts/I18nContext";
import { useTheme } from "../contexts/ThemeContext"; // Добавили хук темы
import { FaUtensils, FaWineGlass, FaCalendarCheck } from "react-icons/fa";

const Home = () => {
  const { lang } = useI18n();
  const { darkMode } = useTheme(); // Получаем состояние темы

  const content = {
    RU: {
      title: "Добро пожаловать в DANTE",
      subtitle: "Изысканная кухня и уютная атмосфера в самом сердце города.",
      btn: "Забронировать стол",
      features: [
        {
          icon: <FaUtensils />,
          title: "Меню",
          text: "Авторские блюда от шефа",
        },
        {
          icon: <FaWineGlass />,
          title: "Бар",
          text: "Эксклюзивная винная карта",
        },
        {
          icon: <FaCalendarCheck />,
          title: "События",
          text: "Живая музыка каждую пятницу",
        },
      ],
    },
    KK: {
      title: "DANTE-ге қош келдіңіздер",
      subtitle: "Қала орталығындағы талғампаз тағамдар мен жайлы атмосфера.",
      btn: "Үстелді брондау",
      features: [
        {
          icon: <FaUtensils />,
          title: "Мәзір",
          text: "Шеф-аспаздан авторлық тағамдар",
        },
        {
          icon: <FaWineGlass />,
          title: "Бар",
          text: "Эксклюзивті шарап картасы",
        },
        {
          icon: <FaCalendarCheck />,
          title: "Іс-шаралар",
          text: "Әр жұмада жанды дауыстағы музыка",
        },
      ],
    },
    EN: {
      title: "Welcome to DANTE",
      subtitle:
        "Exquisite cuisine and cozy atmosphere in the heart of the city.",
      btn: "Book a table",
      features: [
        {
          icon: <FaUtensils />,
          title: "Menu",
          text: "Author's dishes from the chef",
        },
        { icon: <FaWineGlass />, title: "Bar", text: "Exclusive wine list" },
        {
          icon: <FaCalendarCheck />,
          title: "Events",
          text: "Live music every Friday",
        },
      ],
    },
  };

  const current = content[lang] || content.RU;

  return (
    <div className="py-5">
      {/* Hero Section */}
      <Container
        className={`text-center py-5 mb-5 glass-card ${darkMode ? "bg-dark text-white" : "bg-white"}`}
      >
        <h1 className="display-3 fw-bold text-purple mb-4">{current.title}</h1>
        <p className="lead mb-4">{current.subtitle}</p>
        <Button
          as={Link}
          to="/booking"
          variant="outline-primary"
          size="lg"
          className="px-5 rounded-pill border-purple text-purple"
        >
          {current.btn}
        </Button>
      </Container>

      {/* Особенности (Features) */}
      <Container>
        <Row className="g-4">
          {current.features.map((f, i) => (
            <Col key={i} md={4}>
              <Card
                className={`h-100 text-center glass-card p-4 border-0 shadow-sm ${
                  darkMode ? "bg-dark text-white border-secondary" : "bg-white"
                }`}
                style={darkMode ? { border: "1px solid #444" } : {}}
              >
                <div className="fs-1 text-purple mb-3">{f.icon}</div>
                <Card.Title className="fw-bold">{f.title}</Card.Title>
                <Card.Text
                  className={darkMode ? "text-light opacity-75" : "text-muted"}
                >
                  {f.text}
                </Card.Text>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
    </div>
  );
};

export default Home;
