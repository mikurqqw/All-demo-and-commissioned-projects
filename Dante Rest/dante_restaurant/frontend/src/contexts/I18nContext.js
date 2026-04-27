import React, { createContext, useState, useContext } from "react";

const I18nContext = createContext();

export const I18nProvider = ({ children }) => {
  const [lang, setLang] = useState("RU"); // RU, KK, EN
  const [currency, setCurrency] = useState("KZT");

  const rates = {
    KZT: 1,
    USD: 0.0022,
    EUR: 0.002,
    RUB: 0.2,
    CNY: 0.016,
  };

  return (
    <I18nContext.Provider
      value={{ lang, setLang, currency, setCurrency, rates }}
    >
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => useContext(I18nContext);
