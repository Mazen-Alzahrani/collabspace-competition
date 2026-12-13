import { http } from '@/shared/api/http';
import { taskAckSchema, taskPageSchema, type Task } from './tasks.schemas';

/** The board shows at most this many pages (15 tasks each); a notice appears when there are more. */
export const MAX_TASK_PAGES = 10;

export interface TaskBoardData {
  tasks: Task[];
  truncated: boolean;
}

export interface CreateTaskInput {
  name: string;
  projectId: number;
  description: string;
  priority: string;
  status: string;
  /** yyyy-mm-dd, or empty for no due date. */
  dueDate: string;
}

export const tasksApi = {
  /** GET /tasks documents no filters, so the board loads every page (up to the cap) and filters locally. */
  async listAll(signal?: AbortSignal): Promise<TaskBoardData> {
    const options = (page: number) => ({ query: { page }, ...(signal && { signal }) });
    const first = await http.get('/tasks', taskPageSchema, options(1));
    const lastPage = Math.min(first.lastPage, MAX_TASK_PAGES);
    const rest = await Promise.all(
      Array.from({ length: Math.max(0, lastPage - 1) }, (_, index) =>
        http.get('/tasks', taskPageSchema, options(index + 2)),
      ),
    );
    return {
      tasks: [...first.items, ...rest.flatMap((page) => page.items)],
      truncated: first.lastPage > MAX_TASK_PAGES,
    };
  },
  create: (input: CreateTaskInput) =>
    http.post('/tasks', taskAckSchema, {
      body: {
        name: input.name,
        project_id: input.projectId,
        ...(input.description && { description: input.description }),
        priority: input.priority,
        status: input.status,
        ...(input.dueDate && { due_date: input.dueDate }),
      },
    }),
  updateStatus: (id: number, status: string) =>
    http.patch(`/tasks/${id}/status`, taskAckSchema, { body: { status } }),
};
