import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { server } from '@/test/msw/server';
import { renderWithRouter } from '@/test/test-utils';
import { API, meHandler } from '../test-fixtures';
import { ProjectFormView } from './ProjectFormView';

async function fillValid() {
  await userEvent.type(await screen.findByLabelText('Project name'), '  Website redesign ');
  await userEvent.type(screen.getByLabelText('Description'), 'New marketing site');
  await userEvent.type(screen.getByLabelText('Start date'), '2026-12-12');
  await userEvent.type(screen.getByLabelText('Deadline'), '2026-12-20');
}

describe('ProjectFormView', () => {
  it('tells members without permission that they cannot create projects', async () => {
    server.use(meHandler(['Team Member']));
    renderWithRouter(<ProjectFormView />);
    expect(
      await screen.findByText('Only administrators and project managers can create projects.'),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText('Project name')).not.toBeInTheDocument();
  });

  it('validates required fields and the date order before sending anything', async () => {
    server.use(meHandler(['Administrator']));
    renderWithRouter(<ProjectFormView />);
    await userEvent.click(await screen.findByRole('button', { name: 'Create project' }));
    expect(await screen.findByText('Enter a project name.')).toBeInTheDocument();
    expect(screen.getByText('Choose a start date.')).toBeInTheDocument();
    expect(screen.getByText('Choose a deadline.')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Start date'), '2026-12-20');
    await userEvent.type(screen.getByLabelText('Deadline'), '2026-12-10');
    await userEvent.click(screen.getByRole('button', { name: 'Create project' }));
    expect(
      await screen.findByText('The deadline cannot be before the start date.'),
    ).toBeInTheDocument();
  });

  it('creates the project with whole-day dates and opens it', async () => {
    let body: unknown;
    server.use(
      meHandler(['Project Manager']),
      http.post(`${API}/projects`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(
          { success: true, message: 'Created', data: { id: 9 } },
          { status: 201 },
        );
      }),
    );
    const { router } = renderWithRouter(<ProjectFormView />);
    await fillValid();
    await userEvent.selectOptions(screen.getByLabelText('Priority'), 'High');
    await userEvent.click(screen.getByRole('button', { name: 'Create project' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/projects/9'));
    expect(body).toEqual({
      name: 'Website redesign',
      description: 'New marketing site',
      start_date: '2026-12-12T00:00:00',
      deadline: '2026-12-20T23:59:59',
      priority: 'High',
      status: 'Pending',
    });
  });

  it('shows server validation errors on the matching fields', async () => {
    server.use(
      meHandler(['Administrator']),
      http.post(`${API}/projects`, () =>
        HttpResponse.json(
          { message: 'Invalid', errors: { name: ['The name has already been taken.'] } },
          { status: 422 },
        ),
      ),
    );
    renderWithRouter(<ProjectFormView />);
    await fillValid();
    await userEvent.click(screen.getByRole('button', { name: 'Create project' }));
    expect(await screen.findByText('The name has already been taken.')).toBeInTheDocument();
    expect(screen.getByLabelText('Project name')).toHaveAttribute('aria-invalid', 'true');
  });

  it('explains a 403 from the server', async () => {
    server.use(
      meHandler(['Administrator']),
      http.post(`${API}/projects`, () =>
        HttpResponse.json(
          { success: false, message: 'This action is unauthorized.', errors: null },
          { status: 403 },
        ),
      ),
    );
    renderWithRouter(<ProjectFormView />);
    await fillValid();
    await userEvent.click(screen.getByRole('button', { name: 'Create project' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'You do not have permission to do this.',
    );
  });

  it('has no accessibility violations', async () => {
    server.use(meHandler(['Administrator']));
    const { container } = renderWithRouter(<ProjectFormView />);
    await screen.findByLabelText('Project name');
    await expectNoA11yViolations(container);
  });
});
