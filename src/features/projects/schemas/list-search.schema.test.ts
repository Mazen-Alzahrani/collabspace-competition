import { describe, expect, it } from 'vitest';
import { projectsListSearchSchema } from './list-search.schema';

describe('projectsListSearchSchema', () => {
  it('uses defaults for an empty address', () => {
    expect(projectsListSearchSchema.parse({})).toEqual({
      page: 1,
      q: '',
      status: '',
      sort: 'newest',
    });
  });
  it('accepts valid values, including a numeric search text', () => {
    expect(
      projectsListSearchSchema.parse({ page: 3, q: 123, status: 'Completed', sort: 'name' }),
    ).toEqual({ page: 3, q: '123', status: 'Completed', sort: 'name' });
  });
  it('falls back to defaults for hand-edited garbage instead of throwing', () => {
    expect(
      projectsListSearchSchema.parse({ page: -2, q: { a: 1 }, status: 'Nope', sort: 'sideways' }),
    ).toEqual({ page: 1, q: '', status: '', sort: 'newest' });
  });
});
