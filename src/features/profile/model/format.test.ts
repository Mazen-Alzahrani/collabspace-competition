import { describe, expect, it } from 'vitest';
import { formatMonthYear } from './format';

describe('profile formatting', () => {
  it('formats the join month', () => {
    expect(formatMonthYear('2022-04-10T09:00:00Z', 'en')).toBe('Apr 2022');
  });

  it('uses Latin digits in Arabic', () => {
    expect(formatMonthYear('2022-04-10T09:00:00Z', 'ar')).not.toMatch(/[٠-٩]/u);
  });

  it('gives nothing for a missing or unreadable date', () => {
    expect(formatMonthYear(null, 'en')).toBe('');
    expect(formatMonthYear('soon', 'en')).toBe('');
  });
});
