import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { router } from "./app/router";

// 1. ВРЕМЕННО ВЫКЛЮЧАЕМ СТИЛИ, ЧТОБЫ ПРОВЕРИТЬ ПЕРЕВОД
// Если всё заработает, значит проблема была в пути к этому файлу
import "./styles/globals.css";

// 2. ПОДКЛЮЧАЕМ ПЕРЕВОД (ОБЯЗАТЕЛЬНО)
import "./app/i18n";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
