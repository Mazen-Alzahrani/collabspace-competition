import { parseDay } from '@/shared/lib/dates';

/** Share of the project's time window that has passed, clamped to 0-100. */
export function elapsedPercent(start: string, deadline: string, now: Date): number {
  const from = parseDay(start);
  const to = parseDay(deadline);
  if (!from || !to || to.getTime() <= from.getTime()) return 0;
  const ratio = (now.getTime() - from.getTime()) / (to.getTime() - from.getTime());
  return Math.round(Math.min(1, Math.max(0, ratio)) * 100);
}
