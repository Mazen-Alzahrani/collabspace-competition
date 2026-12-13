import { http, HttpResponse } from 'msw';
import { z } from 'zod';
import { getDb, saveDb } from '../db';
import {
  authenticate,
  BASE,
  CREATOR_ROLES,
  fail,
  forcedError,
  ok,
  paginate,
  readBody,
  wait,
} from '../api';
import { findUser, projectDetail, projectListItem, tasksOf } from '../dto';

const PER_PAGE = 6;
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'] as const;
const STATUSES = ['Pending', 'In Progress', 'On Hold', 'Completed', 'Cancelled'] as const;

const createBody = z.object({
  name: z.string().min(1, 'The name field is required.'),
  description: z.string().optional(),
  start_date: z.string().min(1, 'The start date field is required.'),
  deadline: z.string().min(1, 'The deadline field is required.'),
  priority: z.enum(PRIORITIES).optional(),
  status: z.enum(STATUSES).optional(),
});

const idOf = (params: Record<string, string | readonly string[] | undefined>) =>
  Number(params['id']);

export const projectHandlers = [
  http.get(`${BASE}/projects`, async ({ request }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const failure = forcedError();
    if (failure) return failure;
    const newestFirst = [...getDb().projects].sort((a, b) => b.id - a.id);
    const page = paginate(newestFirst, request, PER_PAGE);
    return ok({ ...page, data: page.data.map(projectListItem) }, 'Projects retrieved');
  }),

  http.get(`${BASE}/projects/:id`, async ({ request, params }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const project = getDb().projects.find((candidate) => candidate.id === idOf(params));
    return project
      ? ok(projectDetail(project), 'Project retrieved')
      : fail(404, 'Project not found.');
  }),

  http.get(`${BASE}/projects/:id/teams`, async ({ request, params }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const db = getDb();
    const project = db.projects.find((candidate) => candidate.id === idOf(params));
    if (!project) return fail(404, 'Project not found.');
    const tasks = tasksOf(project);
    const teams = db.teams
      .filter((team) => project.teamIds.includes(team.id))
      .map((team) => {
        const own = tasks.filter(
          (task) => task.assigneeId !== null && team.memberIds.includes(task.assigneeId),
        );
        const done = own.filter((task) => task.status === 'Completed').length;
        return {
          id: team.id,
          name: team.name,
          completion_percentage: own.length === 0 ? 0 : Math.round((done / own.length) * 100),
          total_tasks: own.length,
          completed_tasks: done,
          members: team.memberIds.flatMap((id) => {
            const user = findUser(db, id);
            return user ? [{ id: user.id, name: user.name, avatar_url: null }] : [];
          }),
        };
      });
    return ok(teams, 'Teams retrieved');
  }),

  // Mirrors the real server: only Administrator / Project Manager may create projects.
  http.post(`${BASE}/projects`, async ({ request }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    if (!CREATOR_ROLES.includes(auth.user.role)) {
      return fail(403, 'This action is unauthorized.');
    }
    const body = await readBody(request, createBody);
    if (!body.ok) return body.response;
    const start = new Date(body.data.start_date);
    const end = new Date(body.data.deadline);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      return HttpResponse.json(
        {
          success: false,
          message: 'The given data was invalid.',
          errors: { deadline: ['The deadline field must be a date after or equal to start date.'] },
        },
        { status: 422 },
      );
    }
    const db = getDb();
    const project = {
      id: db.nextIds.project,
      name: body.data.name.trim(),
      description: body.data.description?.trim() || null,
      status: body.data.status ?? 'Pending',
      priority: body.data.priority ?? 'Medium',
      startDate: start.toISOString(),
      deadline: end.toISOString(),
      createdBy: auth.user.id,
      createdAt: new Date().toISOString(),
      teamIds: [],
      memberIds: [auth.user.id],
    };
    db.nextIds.project += 1;
    db.projects.push(project);
    saveDb();
    return ok(projectDetail(project), 'Project created', 201);
  }),
];
