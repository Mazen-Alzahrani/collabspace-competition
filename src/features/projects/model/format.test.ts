import { describe, expect, it } from 'vitest';
import { elapsedPercent, formatDay, parseDay } from './format';

describe('parseDay', () => {
  it('reads the calendar day and ignores the time part and zone', () => {
    expect(parseDay('2026-12-12T23:59:59Z')).toEqual(new Date(2026, 11, 12));
    expect(parseDay('2026-12-12')).toEqual(new Date(2026, 11, 12));
  });
  it('returns null for text that is not a date', () => {
    expect(parseDay('soon')).toBeNull();
  });
});

describe('formatDay', () => {
  it('formats with the locale and falls back to the raw text', () => {
    expect(formatDay('2026-12-12', 'en')).toBe('Dec 12, 2026');
    expect(formatDay('soon', 'en')).toBe('soon');
  });
});

describe('elapsedPercent', () => {
  const start = '2026-01-01';
  const end = '2026-01-11';
  it('is proportional inside the window and clamped outside it', () => {
    expect(elapsedPercent(start, end, new Date(2026, 0, 6))).toBe(50);
    expect(elapsedPercent(start, end, new Date(2025, 11, 1))).toBe(0);
    expect(elapsedPercent(start, end, new Date(2027, 0, 1))).toBe(100);
  });
  it('is 0 for an invalid or empty window', () => {
    expect(elapsedPercent(end, start, new Date(2026, 0, 6))).toBe(0);
    expect(elapsedPercent('x', end, new Date())).toBe(0);
  });
});
