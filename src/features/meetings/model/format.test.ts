import { describe, expect, it } from 'vitest';
import { formatDayHeading, formatTimeRange, formatWeekRange } from './format';

// Intl puts narrow no-break spaces in some outputs; compare with ordinary ones.
const plain = (value: string) => value.replaceAll(/\s/g, ' ');

describe('meeting formatting', () => {
  it('formats a time range in English', () => {
    expect(plain(formatTimeRange('2026-12-14', '14:00', '15:00', 'en'))).toBe('2:00 – 3:00 PM');
  });

  it('uses Latin digits in Arabic', () => {
    expect(formatTimeRange('2026-12-14', '14:00', '15:00', 'ar')).toMatch(/[23]/);
    expect(formatTimeRange('2026-12-14', '14:00', '15:00', 'ar')).not.toMatch(/[٠-٩]/u);
  });

  it('falls back to the raw values when the time cannot be read', () => {
    expect(formatTimeRange('2026-12-14', 'soon', 'later', 'en')).toBe('soon – later');
  });

  it('formats the week range', () => {
    expect(plain(formatWeekRange('2026-12-13', 'en'))).toBe('Dec 13 – 19');
  });

  it('formats a day heading', () => {
    expect(formatDayHeading('2026-12-13', 'en')).toContain('13');
    expect(formatDayHeading('nonsense', 'en')).toBe('nonsense');
  });
});
