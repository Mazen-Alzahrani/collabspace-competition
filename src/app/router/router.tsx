import type { QueryClient } from '@tanstack/react-query';
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  lazyRouteComponent,
} from '@tanstack/react-router';
import { loginSearchSchema, requireAuth, requireGuest } from '@/features/auth';
import { dashboardQueryOptions } from '@/features/dashboard';
import { queryClient } from '@/shared/lib/query-client';
import { RootLayout } from '@/routes/_layouts/RootLayout';
import { NotFoundRoute } from '@/routes/NotFoundRoute';
import { RouteErrorRoute } from '@/routes/RouteErrorRoute';
import { RoutePending } from '@/routes/RoutePending';

interface RouterContext {
  queryClient: QueryClient;
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: NotFoundRoute,
});

// Guest-only pages (sign in, sign up, reset password).
const guestLayout = createRoute({
  getParentRoute: () => rootRoute,
  id: '_guest',
  beforeLoad: requireGuest,
  component: lazyRouteComponent(() => import('@/routes/_layouts/AuthLayout'), 'AuthLayout'),
});

const loginRoute = createRoute({
  getParentRoute: () => guestLayout,
  path: 'login',
  validateSearch: loginSearchSchema,
  component: lazyRouteComponent(() => import('@/routes/auth/LoginRoute'), 'LoginRoute'),
});

const registerRoute = createRoute({
  getParentRoute: () => guestLayout,
  path: 'register',
  component: lazyRouteComponent(() => import('@/routes/auth/RegisterRoute'), 'RegisterRoute'),
});

const forgotPasswordRoute = createRoute({
  getParentRoute: () => guestLayout,
  path: 'forgot-password',
  component: lazyRouteComponent(
    () => import('@/routes/auth/ForgotPasswordRoute'),
    'ForgotPasswordRoute',
  ),
});

// Signed-in area, framed by the app shell.
const appLayout = createRoute({
  getParentRoute: () => rootRoute,
  id: '_app',
  beforeLoad: requireAuth,
  component: lazyRouteComponent(() => import('@/routes/_layouts/AppShellLayout'), 'AppShellLayout'),
});

const dashboardRoute = createRoute({
  getParentRoute: () => appLayout,
  path: '/',
  // Start fetching while the route chunk loads; the component reads it from the cache.
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(dashboardQueryOptions());
  },
  component: lazyRouteComponent(
    () => import('@/routes/dashboard/DashboardRoute'),
    'DashboardRoute',
  ),
});

const routeTree = rootRoute.addChildren([
  guestLayout.addChildren([loginRoute, registerRoute, forgotPasswordRoute]),
  appLayout.addChildren([dashboardRoute]),
]);

export const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  defaultErrorComponent: RouteErrorRoute,
  defaultPendingComponent: RoutePending,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
