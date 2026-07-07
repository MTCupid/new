import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enTranslation from './en.json';
import hiTranslation from './hi.json';
import taTranslation from './ta.json';

// Initialize i18next
const resources = {
  en: enTranslation,
  hi: hiTranslation,
  ta: taTranslation
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('sevasaathi_lang') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // react already safes from xss
    }
  });

export default i18n;
