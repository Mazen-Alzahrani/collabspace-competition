import { http, HttpResponse } from 'msw';

export const API = 'http://localhost/api/v1';

/** Now, in the tests (UTC, so relative times are stable). */
export const NOW = new Date('2026-12-13T10:00:00Z');

/** GET /auth/me as the real server answers (docs/20), plus the profile fields of the OpenAPI UserResource. */
export const meResponse = (overrides: Record<string, unknown> = {}) => ({
  success: true,
  message: 'Profile retrieved successfully.',
  data: {
    user: {
      id: 7,
      name: 'Sara Ali',
      email: 'sara@example.com',
      job_title: 'UI/UX Designer',
      about: 'Experienced designer.\nLoves design systems.',
      years_of_experience: 6,
      phone: '+20 123 456 9878',
      avatar_url: null,
      status: 'active',
      available_status: 'available',
      current_project_id: 1,
      current_project: { id: 1, name: 'Alpha' },
      roles: ['Team Member'],
      permissions: [],
      created_at: '2022-04-10T09:00:00.000000Z',
      updated_at: '2026-12-01T09:00:00.000000Z',
      ...overrides,
    },
    stats: { completed_tasks: 140, total_tasks: 150, hours_worked: 345.5 },
    recent_activities: [
      {
        id: 1,
        category: 'task',
        action: 'completed',
        description: 'Completed task User Research Analysis',
        created_at: '2026-12-13T05:00:00.000000Z',
      },
      {
        id: 2,
        category: 'task',
        action: 'updated',
        description: 'Updated Design System Updates',
        created_at: '2026-12-11T10:00:00.000000Z',
      },
    ],
    teams: [],
    projects: [],
  },
});

export const meHandler = (overrides: Record<string, unknown> = {}) =>
  http.get(`${API}/auth/me`, () => HttpResponse.json(meResponse(overrides)));

export const projectsHandler = () =>
  http.get(`${API}/projects`, () =>
    HttpResponse.json({
      success: true,
      message: 'ok',
      data: {
        data: [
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
        ],
        links: { first: null, last: null, prev: null, next: null },
        meta: { current_page: 1, last_page: 1, per_page: 15, total: 2 },
      },
    }),
  );
