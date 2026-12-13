import { describe, expect, it } from 'vitest';
import { formatAgo, formatMonthYear } from './format';

const NOW = new Date('2026-12-13T10:00:00Z');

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
