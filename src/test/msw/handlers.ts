import type { RequestHandler } from 'msw';

/** Global default handlers. Feature tests override with `server.use(...)`. */
export const handlers: RequestHandler[] = [];
