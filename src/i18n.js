import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import enTranslation from "./locales/en/translation.json";
import elTranslation from "./locales/el/translation.json";

const SUPPORTED_LANGUAGES = ["en", "el"];

const getSavedLanguage = () => {
  try {
    const saved = localStorage.getItem("language");

    return SUPPORTED_LANGUAGES.includes(saved) ? saved : "en";
  } catch {
    // Storage can be blocked (private mode, strict settings)
    return "en";
  }
};

i18n.use(initReactI18next).init({
  resources: {
    en: {
      translation: enTranslation,
    },
    el: {
      translation: elTranslation,
    },
  },
  lng: getSavedLanguage(),
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
  returnNull: false,
});

// Keep <html lang> in sync so screen readers and the browser's
// hyphenation/translation features use the right language.
const syncDocumentLanguage = (lang) => {
  document.documentElement.lang = lang;
};

syncDocumentLanguage(i18n.language);
i18n.on("languageChanged", syncDocumentLanguage);

export default i18n;
