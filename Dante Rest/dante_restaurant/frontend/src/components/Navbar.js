import React from "react";
import { Navbar, Nav, Container, NavDropdown, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useTheme } from "../contexts/ThemeContext";
import { useI18n } from "../contexts/I18nContext";
import { FaSun, FaMoon, FaUserCircle } from "react-icons/fa";

const DanteNavbar = () => {
  const { darkMode, toggleTheme } = useTheme();
  const { lang, setLang, currency, setCurrency } = useI18n();

  const navLinks = {
    RU: { home: "Главная", menu: "Меню", booking: "Бронь" },
    EN: { home: "Home", menu: "Menu", booking: "Booking" },
    KK: { home: "Басты бет", menu: "Мәзір", booking: "Брондау" },
  };

  const t = navLinks[lang] || navLinks.RU;

  return (
    <Navbar
      bg={darkMode ? "dark" : "light"}
      variant={darkMode ? "dark" : "light"}
      expand="lg"
      className="border-bottom sticky-top shadow-sm"
    >
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold text-primary fs-3">
          DANTE
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="mx-auto fw-medium">
            <Nav.Link as={Link} to="/">
              {t.home}
            </Nav.Link>
            <Nav.Link as={Link} to="/menu">
              {t.menu}
            </Nav.Link>
            <Nav.Link as={Link} to="/booking">
              {t.booking}
            </Nav.Link>
          </Nav>

          <Nav className="align-items-center gap-2">
            <NavDropdown title={currency} id="currency-nav">
              {["KZT", "USD", "EUR", "RUB"].map((c) => (
                <NavDropdown.Item key={c} onClick={() => setCurrency(c)}>
                  {c}
                </NavDropdown.Item>
              ))}
            </NavDropdown>

            <NavDropdown title={lang} id="lang-nav">
              <NavDropdown.Item onClick={() => setLang("RU")}>
                Русский (RU)
              </NavDropdown.Item>
              <NavDropdown.Item onClick={() => setLang("EN")}>
                English (EN)
              </NavDropdown.Item>
              <NavDropdown.Item onClick={() => setLang("KK")}>
                Қазақша (KK)
              </NavDropdown.Item>
            </NavDropdown>

            <Button
              variant="link"
              onClick={toggleTheme}
              className="text-decoration-none shadow-none"
            >
              {darkMode ? <FaSun color="yellow" /> : <FaMoon color="gray" />}
            </Button>

            <Nav.Link as={Link} to="/profile">
              <FaUserCircle size={24} />
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default DanteNavbar;
