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
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

/** Share of the project's time window that has passed, clamped to 0-100. */
export function elapsedPercent(start: string, deadline: string, now: Date): number {
  const from = parseDay(start);
  const to = parseDay(deadline);
  if (!from || !to || to.getTime() <= from.getTime()) return 0;
  const ratio = (now.getTime() - from.getTime()) / (to.getTime() - from.getTime());
  return Math.round(Math.min(1, Math.max(0, ratio)) * 100);
}
