import { intlLocale } from '@/shared/lib/intl-locale';

/** Date-only strings ("2026-12-18") are local calendar days; anything else is parsed as a timestamp. */
export function parseApiDate(value: string): Date | null {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export type DueState = 'overdue' | 'today' | 'upcoming';

export function dueState(due: Date, now: Date): DueState {
  const difference = startOfDay(due) - startOfDay(now);
  if (difference < 0) return 'overdue';
  return difference === 0 ? 'today' : 'upcoming';
}

export function isSameDay(a: Date, b: Date): boolean {
  return startOfDay(a) === startOfDay(b);
}

export function formatShortDate(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { month: 'short', day: 'numeric' }).format(
    date,
  );
}

function clock(time: string): string {
  const match = /^(\d{2}):(\d{2})/.exec(time);
  return match ? `${match[1]}:${match[2]}` : time;
}

/** "14:00:00", "15:00:00" -> "14:00 - 15:00". */
export function formatTimeRange(start: string, end: string): string {
  return `${clock(start)} - ${clock(end)}`;
}
