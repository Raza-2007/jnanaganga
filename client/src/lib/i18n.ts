import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import kn from '../locales/kn.json';
import en from '../locales/en.json';

export const LANG_KEY = 'jg_lang';
export type Lang = 'kn' | 'en';

// Kannada is the default for first-time visitors; the choice is remembered afterwards.
const stored = (typeof localStorage !== 'undefined' && localStorage.getItem(LANG_KEY)) as Lang | null;
const initial: Lang = stored === 'en' || stored === 'kn' ? stored : 'kn';

i18n.use(initReactI18next).init({
  resources: { kn: { translation: kn }, en: { translation: en } },
  lng: initial,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});
document.documentElement.lang = initial;

export function applyLanguage(lang: Lang) {
  localStorage.setItem(LANG_KEY, lang);
  document.documentElement.lang = lang;
  return i18n.changeLanguage(lang);
}
export const hasStoredLanguage = () => !!localStorage.getItem(LANG_KEY);
export default i18n;
