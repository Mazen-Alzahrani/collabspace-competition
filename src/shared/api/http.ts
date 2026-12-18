import { z } from 'zod';
import { env } from '@/shared/config/env';
import { logger } from '@/shared/lib/logger';
import { ApiError } from './api-error';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type Query = Readonly<Record<string, string | number | boolean | null | undefined>>;

export interface HttpHooks {
  getToken: () => string | null;
  onUnauthorized: () => void;
}

export interface RequestOptions {
  signal?: AbortSignal;
  query?: Query;
  /** Plain objects are sent as JSON; FormData is sent as multipart. */
  body?: unknown;
}

let hooks: HttpHooks = { getToken: () => null, onUnauthorized: () => undefined };

/** Called once from the composition root (app/) so shared/ does not depend on features/. */
export function configureHttp(next: Partial<HttpHooks>): void {
  hooks = { ...hooks, ...next };
}

/**
 * Success envelope used by the CollabSpace API: { success, message?, data }. `data` is validated per call.
 * `message` is optional because some endpoints (e.g. GET /dashboard) omit it.
 */
const envelopeSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  data: z.unknown(),
});

const errorBodySchema = z.object({
  message: z.string().optional(),
  errors: z.record(z.string(), z.array(z.string())).optional(),
});

function buildUrl(path: string, query?: Query): string {
  const base = env.VITE_API_URL.replace(/\/$/, '');
  const url = new URL(`${base}${path}`, window.location.origin);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    const parsed: unknown = JSON.parse(text);
    return parsed;
  } catch {
    return null;
  }
}

async function request<S extends z.ZodType>(
  method: HttpMethod,
  path: string,
  schema: S,
  options: RequestOptions = {},
): Promise<z.output<S>> {
  const headers = new Headers({ Accept: 'application/json' });
  const token = hooks.getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let body: BodyInit | undefined;
  if (options.body instanceof FormData) {
    body = options.body;
  } else if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
    body = JSON.stringify(options.body);
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method,
      headers,
      ...(body !== undefined && { body }),
      ...(options.signal && { signal: options.signal }),
    });
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') throw cause;
    throw new ApiError(0, 'Network request failed');
  }

  const payload = await readJson(response);

  if (!response.ok) {
    if (response.status === 401) hooks.onUnauthorized();
    const parsed = errorBodySchema.safeParse(payload);
    const message = (parsed.success ? parsed.data.message : undefined) ?? response.statusText;
    throw new ApiError(response.status, message, parsed.success ? (parsed.data.errors ?? {}) : {});
  }

  const wrapped = envelopeSchema.safeParse(payload);
  const result = wrapped.success ? schema.safeParse(wrapped.data.data) : wrapped;
  if (!result.success) {
    logger.error('Unexpected API response shape', { method, path, issues: result.error.issues });
    throw new ApiError(response.status, 'Unexpected response from server');
  }
  return result.data as z.output<S>;
}

/**
 * Downloads a file as a Blob. A plain link cannot carry the Bearer token, so files are fetched
 * here and handed to the browser as an object URL by the caller.
 */
async function download(
  path: string,
  options: Pick<RequestOptions, 'signal' | 'query'> = {},
): Promise<Blob> {
  const headers = new Headers();
  const token = hooks.getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      headers,
      ...(options.signal && { signal: options.signal }),
    });
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') throw cause;
    throw new ApiError(0, 'Network request failed');
  }

  if (!response.ok) {
    if (response.status === 401) hooks.onUnauthorized();
    const parsed = errorBodySchema.safeParse(await readJson(response));
    throw new ApiError(
      response.status,
      (parsed.success ? parsed.data.message : undefined) ?? response.statusText,
    );
  }
  return response.blob();
}

export const http = {
  download,
  get: <S extends z.ZodType>(path: string, schema: S, options?: RequestOptions) =>
    request('GET', path, schema, options),
  post: <S extends z.ZodType>(path: string, schema: S, options?: RequestOptions) =>
    request('POST', path, schema, options),
  put: <S extends z.ZodType>(path: string, schema: S, options?: RequestOptions) =>
    request('PUT', path, schema, options),
  patch: <S extends z.ZodType>(path: string, schema: S, options?: RequestOptions) =>
    request('PATCH', path, schema, options),
  delete: <S extends z.ZodType>(path: string, schema: S, options?: RequestOptions) =>
    request('DELETE', path, schema, options),
};
