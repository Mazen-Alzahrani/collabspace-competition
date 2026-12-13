import { parseDay } from '@/shared/lib/dates';
import { intlLocale } from '@/shared/lib/intl-locale';
import { addDays } from './week';

function atTime(day: string, time: string): Date | null {
  const date = parseDay(day);
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!date || !match) return null;
  date.setHours(Number(match[1]), Number(match[2]));
  return date;
}

/** "2:00 – 3:00 PM" in English, the Arabic equivalent in Arabic. */
export function formatTimeRange(day: string, start: string, end: string, language: string): string {
  const from = atTime(day, start);
  const to = atTime(day, end);
  if (!from || !to) return `${start} – ${end}`;
  return new Intl.DateTimeFormat(intlLocale(language), {
    hour: 'numeric',
    minute: '2-digit',
  }).formatRange(from, to);
}

/** "Dec 13 – 19" for the week that starts on `start`. */
export function formatWeekRange(start: string, language: string): string {
  const from = parseDay(start);
  const to = parseDay(addDays(start, 6));
  if (!from || !to) return start;
  return new Intl.DateTimeFormat(intlLocale(language), {
    month: 'short',
    day: 'numeric',
  }).formatRange(from, to);
}

/** "Sun 13" */
export function formatDayHeading(day: string, language: string): string {
  const date = parseDay(day);
  if (!date) return day;
  return new Intl.DateTimeFormat(intlLocale(language), { weekday: 'short', day: 'numeric' }).format(
    date,
  );
}
