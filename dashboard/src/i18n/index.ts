import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import ar from './ar.json';

// Arabic is the only language for now; English is added in #98 as en.json.
export const resources = {
  ar: { translation: ar },
} as const;

const rtlLanguages = new Set(['ar']);

function applyDirection(lng: string): void {
  document.documentElement.lang = lng;
  document.documentElement.dir = rtlLanguages.has(lng) ? 'rtl' : 'ltr';
}

i18n.on('languageChanged', applyDirection);

void i18n.use(initReactI18next).init({
  resources,
  lng: 'ar',
  fallbackLng: 'ar',
  interpolation: { escapeValue: false }, // React already escapes
});

applyDirection(i18n.language);

export default i18n;
