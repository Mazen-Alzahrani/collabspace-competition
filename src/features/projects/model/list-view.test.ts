import { describe, expect, it } from 'vitest';
import type { ProjectListItem } from '../api/projects.schemas';
import { applyListFilters } from './list-view';

const item = (
  overrides: Partial<ProjectListItem> & Pick<ProjectListItem, 'id' | 'name'>,
): ProjectListItem => ({
  description: null,
  startDate: '2026-01-01',
  deadline: '2026-06-01',
  priority: 'Low',
  status: 'Pending',
  progress: 0,
  ...overrides,
});

const items = [
  item({ id: 1, name: 'Beta', status: 'In Progress', deadline: '2026-03-01' }),
  item({ id: 2, name: 'alpha', status: 'Completed', deadline: '2026-02-01' }),
  item({ id: 3, name: 'Gamma', status: 'In Progress', deadline: '2026-01-01' }),
];
const base = { query: '', status: '', sort: 'newest' } as const;
const names = (list: ProjectListItem[]) => list.map((entry) => entry.name);

describe('applyListFilters', () => {
  it('sorts newest first by id, or oldest first', () => {
    expect(names(applyListFilters(items, base))).toEqual(['Gamma', 'alpha', 'Beta']);
    expect(names(applyListFilters(items, { ...base, sort: 'oldest' }))).toEqual([
      'Beta',
      'alpha',
      'Gamma',
    ]);
  });
  it('sorts by name and by deadline', () => {
    expect(names(applyListFilters(items, { ...base, sort: 'name' }))).toEqual([
      'alpha',
      'Beta',
      'Gamma',
    ]);
    expect(names(applyListFilters(items, { ...base, sort: 'deadline' }))).toEqual([
      'Gamma',
      'alpha',
      'Beta',
    ]);
  });
  it('filters by status and by a case-insensitive name search', () => {
    expect(names(applyListFilters(items, { ...base, status: 'In Progress' }))).toEqual([
      'Gamma',
      'Beta',
    ]);
    expect(names(applyListFilters(items, { ...base, query: '  ALP ' }))).toEqual(['alpha']);
  });
  it('does not change the input array', () => {
    const before = names(items as ProjectListItem[]);
    applyListFilters(items, { ...base, sort: 'name' });
    expect(names(items as ProjectListItem[])).toEqual(before);
  });
});
