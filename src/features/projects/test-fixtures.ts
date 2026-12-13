import { http, HttpResponse } from 'msw';

export const API = 'http://localhost/api/v1';

/** `GET /auth/me` for a user with the given roles (the real server sends `roles: string[]`). */
export const meHandler = (roles: string[]) =>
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
          roles,
        },
        stats: { completed_tasks: 0, total_tasks: 0, hours_worked: 0 },
      },
    }),
  );

const listItem = (id: number, name: string, status: string, priority: string) => ({
  id,
  name,
  description: null,
  start_date: '2026-12-12T00:00:00.000000Z',
  deadline: '2026-12-14T00:00:00.000000Z',
  priority,
  status,
  progress_percentage: 40,
  created_by: 7,
  created_at: null,
  updated_at: null,
});

const page = (items: unknown[], current = 1, last = 1) => ({
  success: true,
  message: 'Projects retrieved',
  data: {
    data: items,
    links: { first: null, last: null, prev: null, next: null },
    meta: { current_page: current, last_page: last, per_page: 15, total: items.length },
  },
});

/** Empty list exactly as the real server returned it for a fresh account. */
export const emptyProjectsResponse = page([]);

export const projectsResponse = page([
  listItem(1, 'Alpha', 'In Progress', 'High'),
  listItem(2, 'SepetGo', 'Completed', 'Medium'),
]);

export const firstOfTwoPagesResponse = page([listItem(1, 'Alpha', 'In Progress', 'High')], 1, 2);
export const secondPageResponse = page([listItem(3, 'Gamma', 'Pending', 'Low')], 2, 2);

/** Shape of OpenAPI `ProjectOverviewResource` (spec only; not seen with real data). */
export const projectDetailResponse = {
  success: true,
  message: 'Project retrieved',
  data: {
    id: 1,
    name: 'Alpha',
    description: 'Keeps tasks and teams in one place.',
    status: 'In Progress',
    priority: 'High',
    progress_percentage: 42,
    due_date_indicator: {
      start_date: '2026-10-12',
      deadline: '2026-12-25',
      total_days: 74,
      days_remaining: 3,
      is_overdue: false,
    },
    tasks_statistics: {
      total: 94,
      pending: 20,
      in_progress: 30,
      in_review: 4,
      completed: 40,
      completion_rate: 42.5,
      pending_percentage: 21,
      in_progress_percentage: 32,
      in_review_percentage: 4,
      completed_percentage: 43,
    },
    counts: { files: 5, meetings: 2, messages: 9, teams: '3', direct_members: 2 },
    teams: [{ id: 1, name: 'UI/UX' }],
    direct_members: [
      {
        id: 7,
        name: 'Mohanad Wahib',
        email: 'm@example.com',
        avatar_url: null,
        job_title: 'Team Lead',
        role: 'Contributor',
      },
    ],
    created_by: 7,
    creator: { id: 7, name: 'Mohanad Wahib', email: 'm@example.com' },
    created_at: null,
    updated_at: null,
  },
};

export const projectTeamsResponse = {
  success: true,
  message: 'Teams retrieved',
  data: [
    {
      id: 1,
      name: 'UI/UX',
      completion_percentage: '60',
      total_tasks: '20',
      completed_tasks: 12,
      members: [],
    },
    {
      id: 2,
      name: 'Backend',
      completion_percentage: 25.4,
      total_tasks: 8,
      completed_tasks: 2,
      members: [],
    },
  ],
};
