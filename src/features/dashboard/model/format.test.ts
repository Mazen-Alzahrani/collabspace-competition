import { describe, expect, it } from 'vitest';
import { dueState, formatTimeRange, isSameDay, parseApiDate } from './format';

const now = new Date(2026, 11, 11, 15, 30);

describe('parseApiDate', () => {
  it('treats date-only strings as local calendar days', () => {
    const date = parseApiDate('2026-12-18');
    expect(date).toEqual(new Date(2026, 11, 18));
  });

  it('parses timestamps and rejects garbage', () => {
    expect(parseApiDate('2026-12-18T10:00:00+00:00')).toBeInstanceOf(Date);
    expect(parseApiDate('not a date')).toBeNull();
  });
});

describe('dueState', () => {
  it.each([
    [new Date(2026, 11, 10, 23, 59), 'overdue'],
    [new Date(2026, 11, 11, 0, 0), 'today'],
    [new Date(2026, 11, 11, 23, 59), 'today'],
    [new Date(2026, 11, 12), 'upcoming'],
  ] as const)('%s is %s', (due, expected) => {
    expect(dueState(due, now)).toBe(expected);
  });
});

describe('isSameDay', () => {
  it('compares calendar days, not instants', () => {
    expect(isSameDay(new Date(2026, 11, 11, 1), new Date(2026, 11, 11, 23))).toBe(true);
    expect(isSameDay(new Date(2026, 11, 11), new Date(2026, 11, 12))).toBe(false);
  });
});

describe('formatTimeRange', () => {
  it('trims seconds', () => {
    expect(formatTimeRange('14:00:00', '15:30:00')).toBe('14:00 - 15:30');
  });

  it('keeps values it does not recognise', () => {
    expect(formatTimeRange('2pm', '3pm')).toBe('2pm - 3pm');
  });
});
