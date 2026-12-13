import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { server } from '@/test/msw/server';
import { renderWithRouter } from '@/test/test-utils';
import '../i18n';
import { API, meHandler, meResponse, NOW } from '../test-fixtures';
import { ProfileView } from './ProfileView';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());

describe('ProfileView', () => {
  it('shows who the user is, since when, and their numbers', async () => {
    server.use(meHandler());
    renderWithRouter(<ProfileView />);
    expect(await screen.findByRole('heading', { name: 'Sara Ali', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('UI/UX Designer')).toBeInTheDocument();
    expect(screen.getByText('Joined Apr 2022')).toBeInTheDocument();
    expect(screen.getByText('Completed Tasks').closest('div')).toHaveTextContent('140');
    expect(screen.getByText('Hours Worked').closest('div')).toHaveTextContent('345.5');
  });

  it('links the gear to the edit page', async () => {
    server.use(meHandler());
    renderWithRouter(<ProfileView />);
    expect(await screen.findByRole('link', { name: 'Edit profile' })).toHaveAttribute(
      'href',
      '/profile/edit',
    );
  });

  it('shows About and the recent activity with how long ago it happened', async () => {
    server.use(meHandler());
    renderWithRouter(<ProfileView />);
    const about = await screen.findByRole('region', { name: 'About' });
    expect(within(about).getByText(/Experienced designer/)).toBeInTheDocument();
    const activity = screen.getByRole('region', { name: 'Recent Activities' });
    expect(within(activity).getByText('Completed task User Research Analysis')).toBeInTheDocument();
    expect(within(activity).getByText('5 hours ago')).toBeInTheDocument();
    expect(within(activity).getByText('2 days ago')).toBeInTheDocument();
  });

  it('links Overview, and Tasks and Files marked as not ready', async () => {
    server.use(meHandler());
    renderWithRouter(<ProfileView />);
    expect(await screen.findByRole('link', { name: 'Overview' })).toHaveAttribute(
      'href',
      '/profile',
    );
    expect(screen.queryByRole('link', { name: /Tasks/ })).not.toBeInTheDocument();
    expect(screen.getByText('Tasks').closest('[aria-disabled="true"]')).toBeInTheDocument();
    expect(screen.getByText('Files').closest('[aria-disabled="true"]')).toBeInTheDocument();
  });

  it('says so when there is nothing to show yet', async () => {
    server.use(
      http.get(`${API}/auth/me`, () =>
        HttpResponse.json({
          success: true,
          message: 'ok',
          data: {
            user: {
              id: 7,
              name: 'New Person',
              email: 'new@example.com',
              job_title: null,
              about: null,
              phone: null,
              avatar_url: null,
              available_status: 'available',
              created_at: null,
            },
            stats: { completed_tasks: 0, total_tasks: 0, hours_worked: 0 },
            recent_activities: [],
          },
        }),
      ),
    );
    renderWithRouter(<ProfileView />);
    expect(await screen.findByText('No job title yet')).toBeInTheDocument();
    expect(
      screen.getByText('Nothing here yet. Add a few lines about yourself.'),
    ).toBeInTheDocument();
    expect(screen.getByText('No recent activity.')).toBeInTheDocument();
    expect(screen.queryByText(/Joined/)).not.toBeInTheDocument();
  });

  it('shows an error with a retry that works', async () => {
    let fail = true;
    server.use(
      http.get(`${API}/auth/me`, () =>
        fail
          ? HttpResponse.json({ message: 'x' }, { status: 500 })
          : HttpResponse.json(meResponse()),
      ),
    );
    renderWithRouter(<ProfileView />);
    expect(await screen.findByRole('alert')).toHaveTextContent('We could not load your profile.');
    fail = false;
    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'Sara Ali', level: 1 })).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    server.use(meHandler());
    const { container } = renderWithRouter(<ProfileView />);
    await screen.findByRole('heading', { name: 'Sara Ali', level: 1 });
    await expectNoA11yViolations(container);
  });
});
