import { http, HttpResponse } from 'msw';
import type { RequestHandler } from 'msw';

/**
 * Global default handlers. Feature tests override with `server.use(...)`.
 * The bell in the top bar asks for the unread count in every test that renders the shell.
 */
export const handlers: RequestHandler[] = [
  http.get('*/api/v1/notifications/unread-count', () =>
    HttpResponse.json({
      success: true,
      message: 'Unread count retrieved successfully.',
      data: { unread_count: 0 },
    }),
  ),
];
