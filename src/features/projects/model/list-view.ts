import type { ProjectListItem } from '../api/projects.schemas';

export const SORT_KEYS = ['newest', 'oldest', 'name', 'deadline'] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export interface ListFilters {
  query: string;
  /** Empty string = all statuses. */
  status: string;
  sort: SortKey;
}

/**
 * The API documents no search, filter or sort parameters for GET /projects,
 * so these apply to the page that is loaded.
 */
export function applyListFilters(
  items: readonly ProjectListItem[],
  { query, status, sort }: ListFilters,
): ProjectListItem[] {
  const needle = query.trim().toLowerCase();
  const visible = items.filter(
    (item) =>
      (!status || item.status === status) && (!needle || item.name.toLowerCase().includes(needle)),
  );
  const compare: Record<SortKey, (a: ProjectListItem, b: ProjectListItem) => number> = {
    newest: (a, b) => b.id - a.id,
    oldest: (a, b) => a.id - b.id,
    name: (a, b) => a.name.localeCompare(b.name),
    deadline: (a, b) => a.deadline.localeCompare(b.deadline),
  };
  return visible.sort(compare[sort]);
}
