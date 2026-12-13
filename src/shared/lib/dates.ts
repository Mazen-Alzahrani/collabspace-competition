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

const UNITS: readonly [Intl.RelativeTimeFormatUnit, number][] = [
  ['day', 86_400_000],
  ['hour', 3_600_000],
  ['minute', 60_000],
];

/** "5 hours ago" / "منذ 5 ساعات", from an ISO date-time. */
export function formatAgo(value: string, now: Date, language: string): string {
  const then = new Date(value);
  if (Number.isNaN(then.getTime())) return '';
  const elapsed = then.getTime() - now.getTime();
  const formatter = new Intl.RelativeTimeFormat(intlLocale(language), { numeric: 'auto' });
  for (const [unit, size] of UNITS) {
    if (Math.abs(elapsed) >= size) return formatter.format(Math.trunc(elapsed / size), unit);
  }
  return formatter.format(0, 'minute');
}
