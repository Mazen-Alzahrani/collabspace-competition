import type { QueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  lazyRouteComponent,
} from '@tanstack/react-router';
import { loginSearchSchema, requireAuth, requireGuest } from '@/features/auth';
import { dashboardQueryOptions } from '@/features/dashboard';
import { meetingListQueryOptions, weekSearchSchema } from '@/features/meetings';
import { projectListQueryOptions } from '@/features/projects';
import { taskBoardQueryOptions } from '@/features/tasks';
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

const projectsRoute = createRoute({
  getParentRoute: () => appLayout,
  path: 'projects',
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(projectListQueryOptions());
  },
  component: lazyRouteComponent(() => import('@/routes/projects/ProjectsRoute'), 'ProjectsRoute'),
});

// Static `new` wins over the dynamic `$projectId` sibling.
const newProjectRoute = createRoute({
  getParentRoute: () => appLayout,
  path: 'projects/new',
  component: lazyRouteComponent(
    () => import('@/routes/projects/NewProjectRoute'),
    'NewProjectRoute',
  ),
});

const projectLayoutRoute = createRoute({
  getParentRoute: () => appLayout,
  path: 'projects/$projectId',
  component: lazyRouteComponent(
    () => import('@/routes/projects/ProjectLayoutRoute'),
    'ProjectLayoutRoute',
  ),
});

const projectOverviewRoute = createRoute({
  getParentRoute: () => projectLayoutRoute,
  path: '/',
  component: lazyRouteComponent(
    () => import('@/routes/projects/ProjectOverviewRoute'),
    'ProjectOverviewRoute',
  ),
});

const projectTeamsRoute = createRoute({
  getParentRoute: () => projectLayoutRoute,
  path: 'teams',
  component: lazyRouteComponent(
    () => import('@/routes/projects/ProjectTeamsRoute'),
    'ProjectTeamsRoute',
  ),
});

const projectTasksRoute = createRoute({
  getParentRoute: () => projectLayoutRoute,
  path: 'tasks',
  component: lazyRouteComponent(
    () => import('@/routes/projects/ProjectTasksRoute'),
    'ProjectTasksRoute',
  ),
});

const projectFilesRoute = createRoute({
  getParentRoute: () => projectLayoutRoute,
  path: 'files',
  component: lazyRouteComponent(
    () => import('@/routes/projects/ProjectFilesRoute'),
    'ProjectFilesRoute',
  ),
});

const projectFileNewRoute = createRoute({
  getParentRoute: () => projectLayoutRoute,
  path: 'files/new',
  component: lazyRouteComponent(
    () => import('@/routes/projects/ProjectFileNewRoute'),
    'ProjectFileNewRoute',
  ),
});

const tasksRoute = createRoute({
  getParentRoute: () => appLayout,
  path: 'tasks',
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(taskBoardQueryOptions());
  },
  component: lazyRouteComponent(() => import('@/routes/tasks/TasksRoute'), 'TasksRoute'),
});

const newTaskRoute = createRoute({
  getParentRoute: () => appLayout,
  path: 'tasks/new',
  validateSearch: z.object({ status: z.string().optional() }),
  component: lazyRouteComponent(() => import('@/routes/tasks/NewTaskRoute'), 'NewTaskRoute'),
});

const meetingsRoute = createRoute({
  getParentRoute: () => appLayout,
  path: 'meetings',
  validateSearch: weekSearchSchema,
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(meetingListQueryOptions());
  },
  component: lazyRouteComponent(() => import('@/routes/meetings/MeetingsRoute'), 'MeetingsRoute'),
});

// Static `new` wins over the dynamic `$meetingId` sibling.
const newMeetingRoute = createRoute({
  getParentRoute: () => appLayout,
  path: 'meetings/new',
  component: lazyRouteComponent(
    () => import('@/routes/meetings/NewMeetingRoute'),
    'NewMeetingRoute',
  ),
});

const meetingRoute = createRoute({
  getParentRoute: () => appLayout,
  path: 'meetings/$meetingId',
  component: lazyRouteComponent(() => import('@/routes/meetings/MeetingRoute'), 'MeetingRoute'),
});

const profileRoute = createRoute({
  getParentRoute: () => appLayout,
  path: 'profile',
  component: lazyRouteComponent(() => import('@/routes/profile/ProfileRoute'), 'ProfileRoute'),
});

const editProfileRoute = createRoute({
  getParentRoute: () => appLayout,
  path: 'profile/edit',
  component: lazyRouteComponent(
    () => import('@/routes/profile/EditProfileRoute'),
    'EditProfileRoute',
  ),
});

const notificationsRoute = createRoute({
  getParentRoute: () => appLayout,
  path: 'notifications',
  component: lazyRouteComponent(
    () => import('@/routes/notifications/NotificationsRoute'),
    'NotificationsRoute',
  ),
});

const routeTree = rootRoute.addChildren([
  guestLayout.addChildren([loginRoute, registerRoute, forgotPasswordRoute]),
  appLayout.addChildren([
    dashboardRoute,
    projectsRoute,
    newProjectRoute,
    projectLayoutRoute.addChildren([
      projectOverviewRoute,
      projectTasksRoute,
      projectTeamsRoute,
      projectFilesRoute,
      projectFileNewRoute,
    ]),
    tasksRoute,
    newTaskRoute,
    meetingsRoute,
    newMeetingRoute,
    meetingRoute,
    profileRoute,
    editProfileRoute,
    notificationsRoute,
  ]),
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
