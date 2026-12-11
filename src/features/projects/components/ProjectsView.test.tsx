import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { server } from '@/test/msw/server';
import { renderWithRouter } from '@/test/test-utils';
import {
  API,
  emptyProjectsResponse,
  firstOfTwoPagesResponse,
  meHandler,
  projectsResponse,
  secondPageResponse,
} from '../test-fixtures';
import { ProjectsView } from './ProjectsView';

function respond(body: unknown, roles: string[] = ['Team Member']) {
  server.use(
    meHandler(roles),
    http.get(`${API}/projects`, () => HttpResponse.json(body as Record<string, unknown>)),
  );
}

describe('ProjectsView', () => {
  it('shows the empty state for an account without projects', async () => {
    respond(emptyProjectsResponse);
    renderWithRouter(<ProjectsView />);
    expect(await screen.findByText('No projects yet.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'All Projects', level: 1 })).toBeInTheDocument();
  });

  it('lists projects in a table with status, priority and progress', async () => {
    respond(projectsResponse);
    renderWithRouter(<ProjectsView />);
    const table = await screen.findByRole('table', { name: 'Projects' });
    const alpha = within(table).getByRole('row', { name: /Alpha/ });
    expect(within(alpha).getByRole('link', { name: 'Alpha' })).toHaveAttribute(
      'href',
      '/projects/1',
    );
    expect(within(alpha).getByText('In Progress')).toBeInTheDocument();
    expect(within(alpha).getByText('High')).toBeInTheDocument();
    expect(within(alpha).getByText('Dec 12, 2026')).toBeInTheDocument();
    expect(within(alpha).getByRole('progressbar', { name: 'Alpha progress' })).toHaveValue(40);
  });

  it('shows "Add Project" only to administrators and project managers', async () => {
    respond(projectsResponse, ['Project Manager']);
    const manager = renderWithRouter(<ProjectsView />);
    expect(await screen.findByRole('link', { name: /Add Project/ })).toHaveAttribute(
      'href',
      '/projects/new',
    );
    manager.unmount();

    respond(projectsResponse, ['Team Member']);
    renderWithRouter(<ProjectsView />);
    await screen.findByRole('table', { name: 'Projects' });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.queryByRole('link', { name: /Add Project/ })).not.toBeInTheDocument();
  });

  it('searches, filters by status and sorts the loaded projects', async () => {
    respond(projectsResponse);
    renderWithRouter(<ProjectsView />);
    await screen.findByRole('table', { name: 'Projects' });
    const rowNames = () => screen.getAllByRole('rowheader').map((header) => header.textContent);
    expect(rowNames()).toEqual(['SepetGo', 'Alpha']); // newest (highest id) first

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Sort by' }), 'Name');
    expect(rowNames()).toEqual(['Alpha', 'SepetGo']);

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Filter by status' }),
      'Completed',
    );
    expect(rowNames()).toEqual(['SepetGo']);

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search projects' }), 'zzz');
    expect(screen.getByText('No projects match your search.')).toBeInTheDocument();
  });

  it('reads the filters from the address and writes changes back to it', async () => {
    respond(projectsResponse);
    const { router } = renderWithRouter(<ProjectsView />, {
      initialPath: '/?status=Completed&sort=name',
    });
    await screen.findByRole('table', { name: 'Projects' });
    expect(screen.getAllByRole('rowheader').map((header) => header.textContent)).toEqual([
      'SepetGo',
    ]);
    expect(screen.getByRole('combobox', { name: 'Filter by status' })).toHaveValue('Completed');

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Filter by status' }),
      'All statuses',
    );
    await waitFor(() => expect(router.state.location.search).toEqual({ sort: 'name' }));
    expect(screen.getAllByRole('rowheader')).toHaveLength(2);
  });

  it('pages through the list with the server page parameter', async () => {
    const pages: (string | null)[] = [];
    server.use(
      meHandler(['Team Member']),
      http.get(`${API}/projects`, ({ request }) => {
        const page = new URL(request.url).searchParams.get('page');
        pages.push(page);
        return HttpResponse.json(
          (page === '2' ? secondPageResponse : firstOfTwoPagesResponse) as Record<string, unknown>,
        );
      }),
    );
    renderWithRouter(<ProjectsView />);
    expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Gamma')).toBeInTheDocument();
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();
    expect(pages).toEqual(['1', '2']);
  });

  it('shows an error with a retry that recovers', async () => {
    let calls = 0;
    server.use(
      meHandler(['Team Member']),
      http.get(`${API}/projects`, () => {
        calls += 1;
        return calls === 1
          ? HttpResponse.json({ message: 'Server Error' }, { status: 500 })
          : HttpResponse.json(projectsResponse as Record<string, unknown>);
      }),
    );
    renderWithRouter(<ProjectsView />);
    expect(await screen.findByText('We could not load the projects.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('table', { name: 'Projects' })).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    respond(projectsResponse, ['Administrator']);
    const { container } = renderWithRouter(<ProjectsView />);
    await screen.findByRole('table', { name: 'Projects' });
    await expectNoA11yViolations(container);
  });
});
