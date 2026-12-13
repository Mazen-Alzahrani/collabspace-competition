import { describe, expect, it } from 'vitest';
import { weekSearchSchema } from './week-search.schema';

describe('weekSearchSchema', () => {
  it('has no week by default', () => {
    expect(weekSearchSchema.parse({})).toEqual({});
  });

  it('keeps a valid week', () => {
    expect(weekSearchSchema.parse({ week: '2026-12-20' })).toEqual({ week: '2026-12-20' });
  });

  it.each(['yesterday', '2026-13-45x', 20261220, null])('ignores a hand-edited %j', (week) => {
    expect(weekSearchSchema.parse({ week }).week).toBeUndefined();
  });
});
