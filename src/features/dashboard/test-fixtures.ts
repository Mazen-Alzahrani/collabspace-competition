/** API-shaped (snake_case) payloads. The empty one mirrors a real response from a fresh account. */
export const API = 'http://localhost/api/v1';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const monthPoint = (index: number, created = 0, completed = 0) => ({
  label: `${MONTHS[index]} 2026`,
  month: MONTHS[index],
  month_number: index + 1,
  year: 2026,
  is_future: false,
  projects: 0,
  created_tasks: created,
  completed_tasks: completed,
});

const section = (items: unknown[], perPage = 5) => ({
  items,
  pagination: { current_page: 1, per_page: perPage, total: items.length },
});

const emptyTasks = {
  total: 0,
  pending: 0,
  in_progress: 0,
  in_review: 0,
  completed: 0,
  pending_percentage: 0,
  in_progress_percentage: 0,
  in_review_percentage: 0,
  completed_percentage: 0,
  overdue: 0,
  assigned_to_me: 0,
  completion_rate: 0,
  by_priority: { low: 0, medium: 0, high: 0, critical: 0 },
};

const dashboardData = {
  overview: {
    projects: { total: 0, active: 0, completed: 0, average_progress: 0 },
    tasks: emptyTasks,
    meetings: { upcoming_count: 0 },
    teams: { total: 0 },
  },
  project_overview: {
    period: 'year',
    year: 2026,
    from: '2026-01-01',
    to: '2026-12-31',
    group_by: 'month',
    data: MONTHS.map((_, index) => monthPoint(index)),
  },
  active_projects: section([]),
  tasks: section([]),
  teams: section([], 10),
  upcoming_meetings: { items: [] },
  recent_files: section([]),
  recent_activity: section([], 10),
};

/** Real server omits `message` on this endpoint. */
export const dashboardEmptyResponse = { success: true, data: dashboardData };

const person = (id: number, name: string) => ({ id, name, avatar_url: null });

/** Item shapes follow the OpenAPI Dashboard*Resource schemas (not yet seen with real data). */
export const dashboardPopulatedResponse = {
  success: true,
  data: {
    ...dashboardData,
    overview: {
      ...dashboardData.overview,
      tasks: {
        ...emptyTasks,
        total: 10,
        pending: 3,
        in_progress: 4,
        in_review: 1,
        completed: 2,
        pending_percentage: 30,
        in_progress_percentage: 40,
        in_review_percentage: 10,
        completed_percentage: 20,
        overdue: 1,
        completion_rate: 20,
      },
    },
    project_overview: {
      ...dashboardData.project_overview,
      data: MONTHS.map((_, index) =>
        index < 6 ? monthPoint(index, (index + 1) * 2, index + 1) : monthPoint(index),
      ),
    },
    active_projects: section([
      { id: 1, name: 'Alpha', progress: 64, tasks_total: 140, tasks_completed: 90 },
      { id: 2, name: 'SepetGo', progress: 43, tasks_total: 120, tasks_completed: 52 },
    ]),
    tasks: section([
      {
        id: 1,
        name: 'Create wireframes',
        priority: 'High',
        status: 'In Progress',
        status_label: 'In Progress',
        due_date: '2000-01-01',
        project: { id: 1, name: 'Alpha' },
        assignee: person(7, 'Sara Ali'),
      },
      {
        id: 2,
        name: 'User research',
        priority: 'Medium',
        status: 'Pending',
        status_label: 'Pending',
        due_date: '2099-12-18',
        project: null,
        assignee: null,
      },
    ]),
    teams: section(
      [{ id: 1, name: 'UI/UX', description: null, members_count: '5', projects_count: 2 }],
      10,
    ),
    upcoming_meetings: {
      items: [
        {
          id: 1,
          title: 'Design Review',
          date: '2099-12-12',
          start_time: '14:00:00',
          end_time: '15:00:00',
          meeting_link: 'https://meet.example.com/abc',
          project: null,
          creator: null,
          participants: [
            person(1, 'Ana Bell'),
            person(2, 'Bo Chen'),
            person(3, 'Cy Dunn'),
            person(4, 'Di Eze'),
          ],
        },
      ],
    },
    recent_files: section([
      {
        id: 1,
        name: 'UX_Research_Summary.pdf',
        mime_type: 'application/pdf',
        file_size_formatted: '1.2 MB',
        download_url: 'https://example.com/f/1',
        uploaded_by: { id: 2, name: 'Mohanad' },
        project: null,
        created_at: '2026-12-10T12:00:00+00:00',
      },
    ]),
  },
};
