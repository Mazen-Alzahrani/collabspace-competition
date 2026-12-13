import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { AppErrorKind } from '@/shared/lib/app-error';
import { common as commonAr } from './locales/ar/common';
import { common as commonEn } from './locales/en/common';

const defaultNS = 'common';

const LANGUAGES = ['en', 'ar'] as const;
export type Language = (typeof LANGUAGES)[number];

/** Each language's own name, so the switcher is readable to someone who cannot read the current one. */
export const LANGUAGE_NAMES: Record<Language, string> = { en: 'English', ar: 'العربية' };

const STORAGE_KEY = 'collabspace.language';

function isLanguage(value: unknown): value is Language {
  return LANGUAGES.some((language) => language === value);
}

/** The saved choice, else the browser's language, else English. */
function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLanguage(saved)) return saved;
  } catch {
    // Storage is blocked (private mode): fall back to the browser language.
  }
  return navigator.language.toLowerCase().startsWith('ar') ? 'ar' : 'en';
}

void i18n.use(initReactI18next).init({
  lng: initialLanguage(),
  fallbackLng: 'en',
  defaultNS,
  ns: [defaultNS],
  resources: { en: { common: commonEn }, ar: { common: commonAr } },
  interpolation: { escapeValue: false },
});

function syncDocument(language: string): void {
  document.documentElement.lang = language;
  document.documentElement.dir = i18n.dir(language);
}
syncDocument(i18n.language);

function rememberLanguage(language: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Storage is blocked: the choice just lasts until the page is closed.
  }
}
i18n.on('languageChanged', syncDocument);
i18n.on('languageChanged', rememberLanguage);

const ERROR_KEYS: Record<AppErrorKind, string> = {
  unauthenticated: 'errors.unauthenticated',
  forbidden: 'errors.forbidden',
  'not-found': 'errors.notFound',
  validation: 'errors.validation',
  network: 'errors.network',
  server: 'errors.server',
  unknown: 'errors.unknown',
};

/** User-facing message key for an error kind (never show raw error.message). */
export function errorMessageKey(kind: AppErrorKind): string {
  return ERROR_KEYS[kind];
}

export { i18n };
