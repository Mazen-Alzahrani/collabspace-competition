import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { AppErrorKind } from '@/shared/lib/app-error';
import { common } from './locales/en/common';

export const defaultNS = 'common';

void i18n.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  defaultNS,
  ns: [defaultNS],
  resources: { en: { common } },
  interpolation: { escapeValue: false },
});

function syncDocument(language: string): void {
  document.documentElement.lang = language;
  document.documentElement.dir = i18n.dir(language);
}
syncDocument(i18n.language);
i18n.on('languageChanged', syncDocument);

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
