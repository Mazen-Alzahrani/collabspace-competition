import { parseDay } from '@/shared/lib/dates';
import type { Meeting } from '../api/meetings.schemas';

const DAYS_IN_WEEK = 7;
/** Weeks start on Sunday, as in Saudi Arabia (the working week is Sunday to Thursday). */
const WEEK_STARTS_ON = 0;

const pad = (value: number) => String(value).padStart(2, '0');

/** Local calendar day as yyyy-mm-dd. */
export function toDay(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(day: string, amount: number): string {
  const date = parseDay(day);
  if (!date) return day;
  return toDay(new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount));
}

/** The first day of the week that contains `day`. */
export function startOfWeek(day: string): string {
  const date = parseDay(day);
  if (!date) return day;
  return addDays(day, -((date.getDay() - WEEK_STARTS_ON + DAYS_IN_WEEK) % DAYS_IN_WEEK));
}

export function weekDays(start: string): string[] {
  return Array.from({ length: DAYS_IN_WEEK }, (_, index) => addDays(start, index));
}

/** The meetings on one day, earliest first. */
export function meetingsOn(meetings: readonly Meeting[], day: string): Meeting[] {
  return meetings
    .filter((meeting) => meeting.date === day)
    .sort((a, b) => a.startTime.localeCompare(b.startTime) || a.title.localeCompare(b.title));
}
