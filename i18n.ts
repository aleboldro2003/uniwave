import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import it from './locales/it.json';
import en from './locales/en.json';

// Detect user language
const getLocales = () => {
    const locales = Localization.getLocales();
    return locales && locales.length > 0 ? locales[0].languageCode : 'it';
};

i18n
  .use(initReactI18next)
  .init({
    resources: {
      it: { translation: it },
      en: { translation: en },
    },
    lng: getLocales() || 'it',
    fallbackLng: 'it',
    interpolation: {
      escapeValue: false,
    },
    compatibilityJSON: 'v3'
  });

export default i18n;

