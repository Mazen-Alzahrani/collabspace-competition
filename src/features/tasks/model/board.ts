import type { Task } from '../api/tasks.schemas';
import { TASK_STATUSES, type TaskStatus } from './constants';

export interface BoardFilters {
  query: string;
  /** null = all projects */
  projectId: number | null;
  mineOnly: boolean;
}

export function applyBoardFilters(
  tasks: readonly Task[],
  { query, projectId, mineOnly }: BoardFilters,
  currentUserId: number | null,
): Task[] {
  const needle = query.trim().toLowerCase();
  return tasks.filter(
    (task) =>
      (projectId === null || task.projectId === projectId) &&
      (!mineOnly || (currentUserId !== null && task.assigneeId === currentUserId)) &&
      (!needle ||
        task.name.toLowerCase().includes(needle) ||
        (task.description ?? '').toLowerCase().includes(needle)),
  );
}

export function groupByStatus(tasks: readonly Task[]): Record<TaskStatus, Task[]> {
  const columns: Record<TaskStatus, Task[]> = {
    Pending: [],
    'In Progress': [],
    'In Review': [],
    Completed: [],
  };
  for (const task of tasks) {
    const column = TASK_STATUSES.find((status) => status === task.status);
    if (column) columns[column].push(task);
  }
  return columns;
}

/** Projects that appear in the loaded tasks, for the project filter. */
export function projectOptions(tasks: readonly Task[]): { id: number; name: string }[] {
  const byId = new Map<number, string>();
  for (const task of tasks) {
    if (task.projectId !== null && task.projectName) byId.set(task.projectId, task.projectName);
  }
  return [...byId].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
}
