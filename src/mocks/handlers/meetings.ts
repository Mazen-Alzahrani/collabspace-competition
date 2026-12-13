import { http } from 'msw';
import { z } from 'zod';
import { getDb, saveDb } from '../db';
import { authenticate, BASE, fail, forcedError, ok, paginate, readBody, wait } from '../api';
import { meetingDto } from '../dto';

const PER_PAGE = 15;

const createBody = z.object({
  title: z.string().min(1, 'The title field is required.'),
  meeting_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'The meeting date field is invalid.'),
  start_time: z.string().regex(/^\d{2}:\d{2}$/, 'The start time field is invalid.'),
  end_time: z.string().regex(/^\d{2}:\d{2}$/, 'The end time field is invalid.'),
  meeting_link: z.url('The meeting link field must be a valid URL.'),
  project_id: z.number(),
  description: z.string().optional(),
});

/** Unlike projects, the OpenAPI documents no role rule for meetings, so the demo lets everyone schedule. */
export const meetingHandlers = [
  http.get(`${BASE}/meetings`, async ({ request }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const failure = forcedError();
    if (failure) return failure;
    const soonestFirst = [...getDb().meetings].sort((a, b) =>
      `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`),
    );
    const page = paginate(soonestFirst, request, PER_PAGE);
    return ok({ ...page, data: page.data.map(meetingDto) }, 'Meetings retrieved successfully.');
  }),

  http.get(`${BASE}/meetings/:id`, async ({ request, params }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const meeting = getDb().meetings.find((candidate) => candidate.id === Number(params['id']));
    if (!meeting) return fail(404, 'Meeting not found.');
    return ok(meetingDto(meeting), 'Meeting retrieved successfully.');
  }),

  http.post(`${BASE}/meetings`, async ({ request }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const body = await readBody(request, createBody);
    if (!body.ok) return body.response;
    const db = getDb();
    if (!db.projects.some((project) => project.id === body.data.project_id)) {
      return fail(422, 'The given data was invalid.', {
        project_id: ['The selected project id is invalid.'],
      });
    }
    if (body.data.end_time <= body.data.start_time) {
      return fail(422, 'The given data was invalid.', {
        end_time: ['The end time field must be a time after start time.'],
      });
    }
    const meeting = {
      id: db.nextIds.meeting,
      title: body.data.title.trim(),
      date: body.data.meeting_date,
      startTime: `${body.data.start_time}:00`,
      endTime: `${body.data.end_time}:00`,
      projectId: body.data.project_id,
      link: body.data.meeting_link,
      description: body.data.description?.trim() || null,
      status: 'Scheduled' as const,
      createdBy: auth.user.id,
      participantIds: [auth.user.id],
    };
    db.nextIds.meeting += 1;
    db.meetings.push(meeting);
    saveDb();
    return ok(meetingDto(meeting), 'Meeting scheduled successfully.', 201);
  }),
];
