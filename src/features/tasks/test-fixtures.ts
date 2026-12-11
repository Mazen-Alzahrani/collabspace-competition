import { http, HttpResponse } from 'msw';

export const API = 'http://localhost/api/v1';

export const meHandler = () =>
  http.get(`${API}/auth/me`, () =>
    HttpResponse.json({
      success: true,
      message: 'ok',
      data: {
        user: {
          id: 7,
          name: 'Sara Ali',
          email: 'sara@example.com',
          job_title: 'Designer',
          avatar_url: null,
          available_status: 'available',
          roles: ['Team Member'],
        },
        stats: { completed_tasks: 0, total_tasks: 0, hours_worked: 0 },
      },
    }),
  );

/** Laravel resource collection, as the real server returns /tasks and /projects. */
export const pageOf = (items: unknown[], current = 1, last = 1) => ({
  success: true,
  message: 'ok',
  data: {
    data: items,
    links: { first: null, last: null, prev: null, next: null },
    meta: { current_page: current, last_page: last, per_page: 15, total: items.length },
  },
});

/** Empty board exactly as the real server answered for a fresh account. */
export const emptyTasksResponse = pageOf([]);

const sara = { id: 7, name: 'Sara Ali', avatar_url: null };
const ali = { id: 8, name: 'Ali Hassan', avatar_url: null };
const alpha = { id: 1, name: 'Alpha' };
const sepet = { id: 2, name: 'SepetGo' };

/** Item shape follows the OpenAPI TaskResource (spec only; not seen with real data). */
export const taskDto = (
  id: number,
  name: string,
  status: string,
  priority: string,
  overrides: Record<string, unknown> = {},
) => ({
  id,
  name,
  description: null,
  project_id: alpha.id,
  project: alpha,
  assigned_to: null,
  assignee: null,
  priority,
  status,
  due_date: null,
  attachments_count: '0',
  ...overrides,
});

export const sampleTasks = () => [
  taskDto(1, 'Create wireframes', 'Pending', 'High', {
    description: 'Initial layout for the main page',
    assigned_to: 7,
    assignee: sara,
    due_date: '2026-12-12',
    attachments_count: '8',
  }),
  taskDto(2, 'Chat prototype', 'In Progress', 'Medium', { assigned_to: 8, assignee: ali }),
  taskDto(3, 'Accessibility audit', 'In Review', 'Low', { project_id: 2, project: sepet }),
  taskDto(4, 'Login screen', 'Completed', 'High', {
    project_id: 2,
    project: sepet,
    assigned_to: 7,
    assignee: sara,
  }),
];

export const projectsForFormResponse = pageOf([
  {
    id: 1,
    name: 'Alpha',
    description: null,
    start_date: '2026-12-01',
    deadline: '2026-12-31',
    priority: 'High',
    status: 'In Progress',
    progress_percentage: 10,
  },
  {
    id: 2,
    name: 'SepetGo',
    description: null,
    start_date: '2026-12-01',
    deadline: '2026-12-31',
    priority: 'Low',
    status: 'Pending',
    progress_percentage: 0,
  },
]);
