import { intlLocale } from '@/shared/lib/intl-locale';

/** "Apr 2022". Empty when the API sent no date. */
export function formatMonthYear(value: string | null, language: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(intlLocale(language), { month: 'short', year: 'numeric' }).format(
    date,
  );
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
