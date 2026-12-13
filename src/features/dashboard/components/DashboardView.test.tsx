import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, type JsonBodyType } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/test-utils';
import { API, dashboardEmptyResponse, dashboardPopulatedResponse } from '../test-fixtures';
import { DashboardView } from './DashboardView';

const respondWith = (body: JsonBodyType) =>
  server.use(http.get(`${API}/dashboard`, () => HttpResponse.json(body)));

describe('DashboardView', () => {
  it('shows a loading state, then friendly empty states for a fresh account', async () => {
    respondWith(dashboardEmptyResponse);
    renderWithProviders(<DashboardView />);
    expect(screen.getByText('Loading…')).toBeInTheDocument();

    expect(await screen.findByText('No active projects yet.')).toBeInTheDocument();
    for (const text of [
      'No files yet.',
      'No tasks to show yet.',
      'You are not in a team yet.',
      'No upcoming meetings.',
      'No task activity in this period yet.',
    ]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
    expect(screen.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Completion Rate' })).getByText('0%'),
    ).toBeInTheDocument();
  });

  it('renders the task counters with their progress', async () => {
    respondWith(dashboardPopulatedResponse);
    renderWithProviders(<DashboardView />);
    const pending = await screen.findByRole('region', { name: 'Pending Tasks' });
    expect(within(pending).getByText('3/10')).toBeInTheDocument();
    expect(within(pending).getByRole('progressbar', { name: 'Pending Tasks' })).toHaveValue(30);
    expect(
      within(screen.getByRole('region', { name: 'Completion Rate' })).getByText('20%'),
    ).toBeInTheDocument();
  });

  it('lists projects, tasks, teams, meetings and files', async () => {
    respondWith(dashboardPopulatedResponse);
    renderWithProviders(<DashboardView />);

    const projects = await screen.findByRole('region', { name: 'Active Projects' });
    expect(within(projects).getByText('Alpha')).toBeInTheDocument();
    expect(within(projects).getByText('Tasks: 90/140')).toBeInTheDocument();

    const tasks = screen.getByRole('region', { name: 'Tasks' });
    expect(within(tasks).getByText('Create wireframes')).toBeInTheDocument();
    expect(within(tasks).getByText('High')).toBeInTheDocument();
    expect(within(tasks).getByText('Overdue since Jan 1 • Alpha')).toBeInTheDocument();
    expect(within(tasks).getByText('Due Dec 18')).toBeInTheDocument();

    const teams = screen.getByRole('region', { name: 'Teams' });
    expect(within(teams).getByText('5 members • 2 projects')).toBeInTheDocument();

    const meetings = screen.getByRole('region', { name: 'Upcoming meetings' });
    expect(within(meetings).getByText('Design Review')).toBeInTheDocument();
    expect(within(meetings).getByText('14:00 - 15:00')).toBeInTheDocument();
    expect(within(meetings).getByText('+1')).toBeInTheDocument();

    const files = screen.getByRole('region', { name: 'Recent Files' });
    expect(within(files).getByText('UX_Research_Summary.pdf')).toBeInTheDocument();
    expect(within(files).getByText('By Mohanad • Dec 10 • 1.2 MB')).toBeInTheDocument();
  });

  it('offers the chart data as a table for screen readers', async () => {
    respondWith(dashboardPopulatedResponse);
    renderWithProviders(<DashboardView />);
    const table = await screen.findByRole('table', {
      name: 'Tasks created and completed per period',
    });
    expect(within(table).getByRole('row', { name: /Jan 2026/ })).toBeInTheDocument();
  });

  it('requests another chart period when the filter changes', async () => {
    const periods: (string | null)[] = [];
    server.use(
      http.get(`${API}/dashboard`, ({ request }) => {
        periods.push(new URL(request.url).searchParams.get('period'));
        return HttpResponse.json(dashboardPopulatedResponse);
      }),
    );
    renderWithProviders(<DashboardView />);
    const select = await screen.findByRole('combobox', { name: 'Period' });
    await userEvent.selectOptions(select, 'Last 6 months');
    await screen.findByRole('combobox', { name: 'Period' });
    await vi.waitFor(() => expect(periods).toEqual(['year', '6_months']));
    expect(select).toHaveValue('6_months');
  });

  it('shows an error with a retry that recovers', async () => {
    let calls = 0;
    server.use(
      http.get(`${API}/dashboard`, () => {
        calls += 1;
        return calls === 1
          ? HttpResponse.json({ message: 'Server Error' }, { status: 500 })
          : HttpResponse.json(dashboardEmptyResponse);
      }),
    );
    renderWithProviders(<DashboardView />);
    expect(await screen.findByText('We could not load the dashboard.')).toBeInTheDocument();
    expect(
      screen.getByText('The server had a problem. Please try again shortly.'),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('No active projects yet.')).toBeInTheDocument();
  });

  it('has no accessibility violations (empty and populated)', async () => {
    respondWith(dashboardPopulatedResponse);
    const populated = renderWithProviders(<DashboardView />);
    await screen.findByText('Alpha');
    await expectNoA11yViolations(populated.container);
    populated.unmount();

    respondWith(dashboardEmptyResponse);
    const empty = renderWithProviders(<DashboardView />);
    await screen.findByText('No active projects yet.');
    await expectNoA11yViolations(empty.container);
  });
});
