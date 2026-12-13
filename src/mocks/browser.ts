import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

/** The request behind an unhandled HTTP frame, if it is one. */
function requestOf(data: unknown): Request | null {
  return typeof data === 'object' &&
    data !== null &&
    'request' in data &&
    data.request instanceof Request
    ? data.request
    : null;
}

/**
 * Starts the in-browser API for the demo. Only imported when __MOCK__ is true (see main.tsx),
 * so normal builds never ship this code. Any /api request without a handler fails loudly instead
 * of reaching the real server; other requests (assets, fonts) pass through untouched.
 */
export async function startDemoApi(): Promise<void> {
  const worker = setupWorker(...handlers);
  await worker.start({
    quiet: true,
    onUnhandledFrame({ frame, defaults }) {
      const request = requestOf(frame.data);
      if (request && new URL(request.url).pathname.startsWith('/api/')) defaults.error();
    },
  });
}
