import { describe, expect, it } from 'vitest';
import { boardSearchSchema } from './board-search.schema';

describe('boardSearchSchema', () => {
  it('has no filters by default', () => {
    expect(boardSearchSchema.parse({})).toEqual({ q: '', mine: false });
  });
  it('reads text, project and the "mine" switch', () => {
    expect(boardSearchSchema.parse({ q: 'chat', project: '2', mine: true })).toEqual({
      q: 'chat',
      project: 2,
      mine: true,
    });
  });
  it('ignores invalid values', () => {
    expect(boardSearchSchema.parse({ project: 'abc', mine: 'yes' })).toEqual({
      q: '',
      mine: false,
    });
  });
});
