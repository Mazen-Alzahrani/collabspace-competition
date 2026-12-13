import { describe, expect, it } from 'vitest';
import { formatAgo, formatDay, parseDay } from './dates';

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
  it('shows Arabic dates in the Gregorian calendar with Latin digits, not Hijri', () => {
    const text = formatDay('2026-12-12', 'ar');
    expect(text).toContain('2026');
    expect(text).toContain('12');
  });
});

describe('formatAgo', () => {
  const NOW = new Date('2026-12-13T10:00:00Z');

  it.each([
    ['2026-12-13T05:00:00Z', '5 hours ago'],
    ['2026-12-11T10:00:00Z', '2 days ago'],
    ['2026-12-13T09:30:00Z', '30 minutes ago'],
    ['2026-12-12T10:00:00Z', 'yesterday'],
  ])('says how long ago %s was', (value, expected) => {
    expect(formatAgo(value, NOW, 'en')).toBe(expected);
  });

  it('treats the last moments as "now" and bad input as nothing', () => {
    expect(formatAgo('2026-12-13T09:59:40Z', NOW, 'en')).toBe('this minute');
    expect(formatAgo('later', NOW, 'en')).toBe('');
  });

  it('speaks Arabic when asked', () => {
    expect(formatAgo('2026-12-13T05:00:00Z', NOW, 'ar')).toMatch(/[؀-ۿ]/u);
  });
});
