import { describe, expect, it } from 'vitest';
import { niceScale, seriesPath, shortLabel } from './chart-scale';

describe('niceScale', () => {
  it('gives whole-number ticks that cover the maximum', () => {
    expect(niceScale(3)).toEqual({ max: 4, ticks: [0, 1, 2, 3, 4] });
    expect(niceScale(18)).toEqual({ max: 20, ticks: [0, 5, 10, 15, 20] });
    expect(niceScale(94).max).toBeGreaterThanOrEqual(94);
  });

  it('never uses fractional steps, even for empty or tiny data', () => {
    expect(niceScale(0)).toEqual({ max: 4, ticks: [0, 1, 2, 3, 4] });
    expect(niceScale(1).ticks.every(Number.isInteger)).toBe(true);
  });
});

describe('seriesPath', () => {
  it('maps values to column centres, with larger values higher up', () => {
    const { line } = seriesPath([0, 10], 10);
    expect(line).toBe('M25.00 100.00 L75.00 0.00');
  });

  it('closes the area down to the baseline', () => {
    const { area } = seriesPath([5, 5], 10);
    expect(area.endsWith('L75.00 100 L25.00 100 Z')).toBe(true);
  });

  it('returns empty paths without data', () => {
    expect(seriesPath([], 10)).toEqual({ line: '', area: '' });
    expect(seriesPath([1], 0)).toEqual({ line: '', area: '' });
  });
});

describe('shortLabel', () => {
  it('keeps just the month for "Mon YYYY" labels', () => {
    expect(shortLabel('Jan 2026')).toBe('Jan');
    expect(shortLabel('Dec 01')).toBe('Dec 01');
  });
});
