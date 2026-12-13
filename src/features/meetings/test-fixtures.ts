import { http, HttpResponse } from 'msw';

export const API = 'http://localhost/api/v1';

/** Today in the tests: a Sunday, so "this week" is 13–19 December 2026. */
export const TODAY = new Date(2026, 11, 13, 10, 0);

export const pageOf = (items: unknown[], current = 1, last = 1) => ({
  success: true,
  message: 'ok',
  data: {
    data: items,
    links: { first: null, last: null, prev: null, next: null },
    meta: { current_page: current, last_page: last, per_page: 15, total: items.length },
  },
});

/** Item shape follows the OpenAPI MeetingResource (spec only; the test account has no meetings). */
export const meetingDto = (
  id: number,
  title: string,
  date: string,
  start: string,
  end: string,
  overrides: Record<string, unknown> = {},
) => ({
  id,
  title,
  meeting_date: date,
  start_time: start,
  end_time: end,
  meeting_link: 'https://meet.example.com/room',
  description: 'Agenda for the meeting',
  status: 'Scheduled',
  project_id: 1,
  project: { id: 1, name: 'Alpha' },
  participants_count: '2',
  participants: [
    { id: 7, name: 'Sara Ali', avatar_url: null },
    { id: 8, name: 'Ali Hassan', avatar_url: null },
  ],
  ...overrides,
});

export const sampleMeetings = () => [
  meetingDto(1, 'Daily Standup', '2026-12-13', '09:30:00', '09:45:00'),
  meetingDto(2, 'Design Review', '2026-12-14', '14:00:00', '15:00:00'),
  meetingDto(3, 'Vendor Call', '2026-12-15', '12:00:00', '12:30:00', { status: 'Cancelled' }),
  meetingDto(4, 'Next Week Planning', '2026-12-21', '10:00:00', '11:00:00'),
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
]);

export const meetingsHandler = (items: unknown[] = sampleMeetings()) =>
  http.get(`${API}/meetings`, () => HttpResponse.json(pageOf(items)));
