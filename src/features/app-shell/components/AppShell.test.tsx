import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
  type AnyRouter,
} from '@tanstack/react-router';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/test-utils';
import '../i18n';
import { AppShell } from './AppShell';

function renderShell() {
  const root = createRootRoute({
    component: () => (
      <AppShell>
        <Outlet />
      </AppShell>
    ),
  });
  const home = createRoute({
    getParentRoute: () => root,
    path: '/',
    component: () => <h1>Home page</h1>,
  });
  const other = createRoute({
    getParentRoute: () => root,
    path: '/other',
    component: () => <h1>Other page</h1>,
  });
  const router: AnyRouter = createRouter({
    routeTree: root.addChildren([home, other]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  });
  return { ...renderWithProviders(<RouterProvider router={router} />), router };
}

const API = 'http://localhost/api/v1';

/** Minimal GET /auth/me payload (API shape) for the signed-in user. */
const meResponse = {
  success: true,
  message: 'Profile retrieved successfully.',
  data: {
    user: {
      id: 7,
      name: 'Sara Ali',
      email: 'sara@example.com',
      job_title: 'Designer',
      avatar_url: null,
      available_status: 'available',
      current_project: null,
    },
    stats: { completed_tasks: 1, total_tasks: 3, hours_worked: 4.5 },
  },
};

const meOk = () => server.use(http.get(`${API}/auth/me`, () => HttpResponse.json(meResponse)));

describe('AppShell', () => {
  it('shows the signed-in user name and job title', async () => {
    meOk();
    renderShell();
    expect(await screen.findByText('Sara Ali')).toBeInTheDocument();
    expect(screen.getByText('Designer')).toBeInTheDocument();
  });

  it('keeps sign-out available when the profile fails to load', async () => {
    server.use(
      http.get(`${API}/auth/me`, () => HttpResponse.json({ message: 'x' }, { status: 500 })),
    );
    renderShell();
    expect(await screen.findByText('Could not load your profile.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeEnabled();
  });

  it('marks the current page in the nav and shows unbuilt pages as disabled', async () => {
    meOk();
    renderShell();
    const nav = await screen.findByRole('navigation', { name: 'Main' });
    const dashboard = await screen.findByRole('link', { name: 'Dashboard' });
    expect(nav).toContainElement(dashboard);
    expect(dashboard).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('link', { name: /Chats/ })).not.toBeInTheDocument();
    expect(screen.getByText('Chats').closest('[aria-disabled="true"]')).toBeInTheDocument();
  });

  it('moves focus to the main area after navigating, but not on first load', async () => {
    meOk();
    const { router } = renderShell();
    const main = await screen.findByRole('main');
    expect(main).not.toHaveFocus();
    await act(async () => {
      router.history.push('/other');
    });
    expect(await screen.findByRole('heading', { name: 'Other page' })).toBeInTheDocument();
    expect(main).toHaveFocus();
  });

  it('skip link moves focus to the main area', async () => {
    meOk();
    renderShell();
    const main = await screen.findByRole('main');
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(main).toHaveFocus();
  });

  it('has no accessibility violations', async () => {
    meOk();
    const { container } = renderShell();
    await screen.findByText('Sara Ali');
    await expectNoA11yViolations(container);
  });

  it('links the bell to the notifications page and shows how many are unread', async () => {
    meOk();
    server.use(
      http.get(`${API}/notifications/unread-count`, () =>
        HttpResponse.json({ success: true, message: 'ok', data: { unread_count: 3 } }),
      ),
    );
    renderShell();
    const bell = await screen.findByRole('link', { name: 'Notifications, 3 unread' });
    expect(bell).toHaveAttribute('href', '/notifications');
  });

  it('shows the bell without a count when nothing is unread', async () => {
    meOk();
    renderShell();
    expect(await screen.findByRole('link', { name: 'Notifications' })).toBeInTheDocument();
  });

  it('folds the bell, name and sign-out into one avatar menu on a phone', async () => {
    meOk();
    // jsdom has no matchMedia: pretend the screen is narrower than `sm`.
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    renderShell();
    const menu = await screen.findByRole('button', { name: 'Account menu' });
    expect(screen.queryByRole('link', { name: 'Notifications' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
    await userEvent.click(menu);
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeEnabled();
  });
});

afterEach(() => vi.unstubAllGlobals());
