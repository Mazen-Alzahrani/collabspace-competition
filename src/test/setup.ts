import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import '@/shared/i18n';
import { server } from './msw/server';

// jsdom lacks these; stub them so axe/router do not print "Not implemented" noise.
window.scrollTo = vi.fn<() => void>();
HTMLCanvasElement.prototype.getContext = vi.fn<() => null>(
  () => null,
) as unknown as HTMLCanvasElement['getContext'];

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  localStorage.clear();
  sessionStorage.clear();
});

afterAll(() => {
  server.close();
});
