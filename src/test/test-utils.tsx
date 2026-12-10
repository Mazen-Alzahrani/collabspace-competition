import { QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
  type AnyRouter,
} from '@tanstack/react-router';
import { render, type RenderResult } from '@testing-library/react';
import type { ReactElement } from 'react';
import { createQueryClient } from '@/shared/lib/query-client';

/** Renders with a fresh QueryClient (retries off) so tests stay isolated and deterministic. */
export function renderWithProviders(ui: ReactElement): RenderResult {
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({ queries: { retry: false }, mutations: { retry: false } });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

/**
 * Like renderWithProviders, inside a throwaway in-memory router so `<Link>` / `useNavigate` work.
 * Use `findBy*` for the first query: the router renders asynchronously.
 */
export function renderWithRouter(
  ui: ReactElement,
  { initialPath = '/' }: { initialPath?: string } = {},
): RenderResult & { router: AnyRouter } {
  const rootRoute = createRootRoute({ component: () => ui });
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: [initialPath] }),
  });
  return { ...renderWithProviders(<RouterProvider router={router} />), router };
}
