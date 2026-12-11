import { delay, HttpResponse } from 'msw';
import type { z } from 'zod';
import { logger } from '@/shared/lib/logger';
import { getDb } from './db';
import type { MockUser, Role } from './types';

/** Matches any origin, so the handlers work in the browser and in vitest. */
export const BASE = '*/api/v1';

/** Simulated network delay in ms (tests set 0). */
export const latency = { ms: 250 };

/** Set `localStorage['collabspace.demo-error']` to a status (e.g. 500) to see the error states. */
export const DEMO_ERROR_KEY = 'collabspace.demo-error';

export const wait = async (): Promise<void> => {
  if (latency.ms > 0) await delay(latency.ms);
};

export const ok = (data: unknown, message = 'OK', status = 200) =>
  HttpResponse.json({ success: true, message, data }, { status });

export const fail = (status: number, message: string, errors?: Record<string, string[]>) =>
  HttpResponse.json({ success: false, message, ...(errors && { errors }) }, { status });

export function forcedError() {
  try {
    const code = Number(window.localStorage.getItem(DEMO_ERROR_KEY));
    return code >= 400 ? fail(code, 'Simulated server error (demo)') : null;
  } catch (error) {
    logger.warn('Could not read the demo error switch', { error: String(error) });
    return null;
  }
}

type Parsed<S extends z.ZodType> =
  | { ok: true; data: z.output<S> }
  | { ok: false; response: Response };

/** Validates a JSON body and answers like Laravel: 422 with `errors` keyed by field. */
export async function readBody<S extends z.ZodType>(
  request: Request,
  schema: S,
): Promise<Parsed<S>> {
  let json: unknown = null;
  try {
    json = await request.json();
  } catch {
    json = null;
  }
  const result = schema.safeParse(json ?? {});
  if (result.success) return { ok: true, data: result.data };
  const errors: Record<string, string[]> = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0] ?? 'body');
    const message =
      issue.code === 'invalid_type' ? `The ${field} field is required.` : issue.message;
    (errors[field] ??= []).push(message);
  }
  return { ok: false, response: fail(422, 'The given data was invalid.', errors) };
}

export const tokenFor = (user: MockUser) => `demo.${user.id}`;

/** Resolves the caller from `Authorization: Bearer demo.<id>`, or answers 401 like the real API. */
export function authenticate(
  request: Request,
): { ok: true; user: MockUser } | { ok: false; response: Response } {
  const header = request.headers.get('Authorization') ?? '';
  const id = Number(/^Bearer demo\.(\d+)$/.exec(header)?.[1]);
  const user = getDb().users.find((candidate) => candidate.id === id);
  return user
    ? { ok: true, user }
    : { ok: false, response: fail(401, 'Unauthenticated.') };
}

export const CREATOR_ROLES: readonly Role[] = ['Administrator', 'Project Manager'];

export function paginate<T>(items: readonly T[], request: Request, perPage: number) {
  const requested = Number(new URL(request.url).searchParams.get('page'));
  const lastPage = Math.max(1, Math.ceil(items.length / perPage));
  const current = Number.isInteger(requested) && requested >= 1 ? Math.min(requested, lastPage) : 1;
  return {
    data: items.slice((current - 1) * perPage, current * perPage),
    links: { first: null, last: null, prev: null, next: null },
    meta: { current_page: current, last_page: lastPage, per_page: perPage, total: items.length },
  };
}
