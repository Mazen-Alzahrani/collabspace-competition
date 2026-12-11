import { http } from 'msw';
import { z } from 'zod';
import { getDb, saveDb } from '../db';
import { authenticate, BASE, fail, forcedError, ok, paginate, readBody, wait } from '../api';
import { taskDto } from '../dto';

const PER_PAGE = 15;
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'] as const;
const STATUSES = ['Pending', 'In Progress', 'In Review', 'Completed'] as const;

const createBody = z.object({
  name: z.string().min(1, 'The name field is required.'),
  project_id: z.number(),
  description: z.string().optional(),
  priority: z.enum(PRIORITIES).optional(),
  status: z.enum(STATUSES).optional(),
  due_date: z.string().optional(),
});
const statusBody = z.object({ status: z.enum(STATUSES, 'The selected status is invalid.') });

export const taskHandlers = [
  http.get(`${BASE}/tasks`, async ({ request }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const failure = forcedError();
    if (failure) return failure;
    const newestFirst = [...getDb().tasks].sort((a, b) => b.id - a.id);
    const page = paginate(newestFirst, request, PER_PAGE);
    return ok({ ...page, data: page.data.map(taskDto) }, 'Tasks retrieved');
  }),

  http.post(`${BASE}/tasks`, async ({ request }) => {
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
    const status = body.data.status ?? 'Pending';
    const now = new Date().toISOString();
    const task = {
      id: db.nextIds.task,
      name: body.data.name.trim(),
      description: body.data.description?.trim() || null,
      projectId: body.data.project_id,
      assigneeId: auth.user.id,
      priority: body.data.priority ?? 'Medium',
      status,
      dueDate: body.data.due_date ?? null,
      createdAt: now,
      completedAt: status === 'Completed' ? now : null,
    };
    db.nextIds.task += 1;
    db.tasks.push(task);
    saveDb();
    return ok(taskDto(task), 'Task created', 201);
  }),

  http.patch(`${BASE}/tasks/:id/status`, async ({ request, params }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const body = await readBody(request, statusBody);
    if (!body.ok) return body.response;
    const task = getDb().tasks.find((candidate) => candidate.id === Number(params['id']));
    if (!task) return fail(404, 'Task not found.');
    task.status = body.data.status;
    task.completedAt = body.data.status === 'Completed' ? new Date().toISOString() : null;
    saveDb();
    return ok(taskDto(task), 'Task status updated');
  }),
];
