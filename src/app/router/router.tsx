import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
} from '@tanstack/react-router';
import { RootLayout } from '@/routes/_layouts/RootLayout';
import { NotFoundRoute } from '@/routes/NotFoundRoute';
import { RouteErrorRoute } from '@/routes/RouteErrorRoute';

const rootRoute = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFoundRoute,
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: lazyRouteComponent(() => import('@/routes/home/HomeRoute'), 'HomeRoute'),
});

const routeTree = rootRoute.addChildren([homeRoute]);

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  defaultErrorComponent: RouteErrorRoute,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
