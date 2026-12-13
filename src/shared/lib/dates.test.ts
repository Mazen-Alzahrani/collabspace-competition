import { describe, expect, it } from 'vitest';
import { formatDay, parseDay } from './dates';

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
