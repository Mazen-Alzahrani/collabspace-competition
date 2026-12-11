import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { server } from '@/test/msw/server';
import { renderWithRouter } from '@/test/test-utils';
import { API, pageOf, projectsForFormResponse } from '../test-fixtures';
import { TaskFormView } from './TaskFormView';

const withProjects = () =>
  server.use(http.get(`${API}/projects`, () => HttpResponse.json(projectsForFormResponse)));

async function fillValid() {
  await userEvent.type(await screen.findByLabelText('Task name'), '  Create wireframes ');
  await screen.findByRole('option', { name: 'Alpha' });
  await userEvent.selectOptions(screen.getByLabelText('Project'), 'Alpha');
}

describe('TaskFormView', () => {
  it('validates the required fields before sending anything', async () => {
    withProjects();
    renderWithRouter(<TaskFormView />);
    await screen.findByRole('option', { name: 'Alpha' });
    await userEvent.click(screen.getByRole('button', { name: 'Create task' }));
    expect(await screen.findByText('Enter a task name.')).toBeInTheDocument();
    expect(screen.getByText('Choose a project.')).toBeInTheDocument();
  });

  it('creates the task, using the status of the column it was started from', async () => {
    withProjects();
    let body: unknown;
    server.use(
      http.post(`${API}/tasks`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(
          { success: true, message: 'ok', data: { id: 5 } },
          { status: 201 },
        );
      }),
    );
    const { router } = renderWithRouter(<TaskFormView initialStatus="In Review" />);
    await fillValid();
    await userEvent.type(screen.getByLabelText('Due date (optional)'), '2026-12-20');
    await userEvent.click(screen.getByRole('button', { name: 'Create task' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/tasks'));
    expect(body).toEqual({
      name: 'Create wireframes',
      project_id: 1,
      priority: 'Medium',
      status: 'In Review',
      due_date: '2026-12-20',
    });
  });

  it('shows server validation errors on the matching fields', async () => {
    withProjects();
    server.use(
      http.post(`${API}/tasks`, () =>
        HttpResponse.json(
          { message: 'Invalid', errors: { project_id: ['The selected project is invalid.'] } },
          { status: 422 },
        ),
      ),
    );
    renderWithRouter(<TaskFormView />);
    await fillValid();
    await userEvent.click(screen.getByRole('button', { name: 'Create task' }));
    expect(await screen.findByText('The selected project is invalid.')).toBeInTheDocument();
  });

  it('explains a 403 from the server', async () => {
    withProjects();
    server.use(
      http.post(`${API}/tasks`, () =>
        HttpResponse.json({ message: 'This action is unauthorized.' }, { status: 403 }),
      ),
    );
    renderWithRouter(<TaskFormView />);
    await fillValid();
    await userEvent.click(screen.getByRole('button', { name: 'Create task' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'You do not have permission to do this.',
    );
  });

  it('asks for a project first when there are none', async () => {
    server.use(http.get(`${API}/projects`, () => HttpResponse.json(pageOf([]))));
    renderWithRouter(<TaskFormView />);
    expect(
      await screen.findByText('You need a project before you can add tasks.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create task' })).toBeDisabled();
  });

  it('has no accessibility violations', async () => {
    withProjects();
    const { container } = renderWithRouter(<TaskFormView />);
    await screen.findByRole('option', { name: 'Alpha' });
    await expectNoA11yViolations(container);
  });
});
