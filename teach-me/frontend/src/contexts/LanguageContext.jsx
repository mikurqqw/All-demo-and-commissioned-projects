import React, { createContext, useState, useContext } from "react";

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState("ru");
  const t = (key) => {
    const dict = {
      ru: { subjects: "Предметы", login: "Войти" },
      kk: { subjects: "Пәндер", login: "Кіру" },
      en: { subjects: "Subjects", login: "Login" },
    };
    return dict[lang][key] || key;
  };
  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => useContext(LanguageContext);
