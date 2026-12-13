import { intlLocale } from './intl-locale';

/** Calendar day from an ISO date or date-time ("2026-12-12", "2026-12-12T00:00:00Z"), ignoring the time zone. */
export function parseDay(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDay(value: string, locale: string): string {
  const date = parseDay(value);
  if (!date) return value;
  return new Intl.DateTimeFormat(intlLocale(locale), {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}
