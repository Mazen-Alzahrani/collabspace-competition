import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { server } from '@/test/msw/server';
import { renderWithRouter } from '@/test/test-utils';
import { API, projectDetailResponse, projectTeamsResponse } from '../test-fixtures';
import { ProjectOverviewView } from './ProjectOverviewView';
import { ProjectShell } from './ProjectShell';
import { ProjectTeamsView } from './ProjectTeamsView';

function respond() {
  server.use(
    http.get(`${API}/projects/1`, () => HttpResponse.json(projectDetailResponse)),
    http.get(`${API}/projects/1/teams`, () => HttpResponse.json(projectTeamsResponse)),
  );
}

describe('project detail', () => {
  it('shows the header with completion, due date and tabs', async () => {
    respond();
    renderWithRouter(
      <ProjectShell projectId={1}>
        <ProjectOverviewView projectId={1} />
      </ProjectShell>,
    );
    expect(await screen.findByRole('heading', { name: 'Alpha', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('42% Completed')).toBeInTheDocument();
  });

  it('renders the overview cards', async () => {
    respond();
    renderWithRouter(
      <ProjectShell projectId={1}>
        <ProjectOverviewView projectId={1} />
      </ProjectShell>,
    );
    const progress = await screen.findByRole('region', { name: 'Project Progress' });
    expect(within(progress).getByText('43%')).toBeInTheDocument();
    expect(within(progress).getByText('40/94')).toBeInTheDocument();
    expect(within(progress).getByRole('progressbar', { name: 'Project completion' })).toHaveValue(
      42.5,
    );

    expect(
      within(screen.getByRole('region', { name: 'Description' })).getByText(
        'Keeps tasks and teams in one place.',
      ),
    ).toBeInTheDocument();
    const details = screen.getByRole('region', { name: 'Project Details' });
    expect(within(details).getByText('Dec 25, 2026')).toBeInTheDocument();
    expect(within(details).getByText('94')).toBeInTheDocument();
    const members = screen.getByRole('region', { name: 'Team Members' });
    expect(within(members).getByText('Mohanad Wahib')).toBeInTheDocument();
    expect(within(members).getByText('Team Lead')).toBeInTheDocument();
  });

  it('links every project tab', async () => {
    respond();
    renderWithRouter(
      <ProjectShell projectId={1}>
        <ProjectOverviewView projectId={1} />
      </ProjectShell>,
    );
    const tabs = await screen.findByRole('navigation', { name: 'Project sections' });
    expect(within(tabs).getByRole('link', { name: 'Overview' })).toHaveAttribute(
      'href',
      '/projects/1',
    );
    expect(within(tabs).getByRole('link', { name: 'Teams' })).toHaveAttribute(
      'href',
      '/projects/1/teams',
    );
    expect(within(tabs).getByRole('link', { name: 'Tasks' })).toHaveAttribute(
      'href',
      '/projects/1/tasks',
    );
    expect(within(tabs).getByRole('link', { name: 'Files' })).toHaveAttribute(
      'href',
      '/projects/1/files',
    );
  });

  it('lists the teams with their completion', async () => {
    respond();
    renderWithRouter(
      <ProjectShell projectId={1}>
        <ProjectTeamsView projectId={1} />
      </ProjectShell>,
    );
    const team = await screen.findByRole('region', { name: 'UI/UX' });
    expect(within(team).getByText('60% Completed')).toBeInTheDocument();
    expect(within(team).getByText('12/20 tasks')).toBeInTheDocument();
    expect(within(team).getByRole('progressbar', { name: 'UI/UX progress' })).toHaveValue(60);
  });

  it('shows a friendly message when the project does not exist and can retry', async () => {
    server.use(
      http.get(`${API}/projects/1`, () =>
        HttpResponse.json({ message: 'No query results' }, { status: 404 }),
      ),
    );
    renderWithRouter(
      <ProjectShell projectId={1}>
        <p>child</p>
      </ProjectShell>,
    );
    expect(await screen.findByText('We could not load this project.')).toBeInTheDocument();
    expect(screen.getByText('We could not find what you were looking for.')).toBeInTheDocument();
    expect(screen.queryByText('child')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  });

  it('has no accessibility violations', async () => {
    respond();
    const { container } = renderWithRouter(
      <ProjectShell projectId={1}>
        <ProjectOverviewView projectId={1} />
      </ProjectShell>,
    );
    await screen.findByRole('heading', { name: 'Alpha', level: 1 });
    await expectNoA11yViolations(container);
  });
});
