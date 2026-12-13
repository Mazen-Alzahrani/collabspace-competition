import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { server } from '@/test/msw/server';
import { renderWithRouter } from '@/test/test-utils';
import { API, emptyTasksResponse, meHandler, pageOf, sampleTasks, taskDto } from '../test-fixtures';
import { TasksView } from './TasksView';

/** A tiny in-memory server: GET /tasks reflects earlier PATCH /tasks/{id}/status calls. */
function useTaskServer({ failPatch = false }: { failPatch?: boolean } = {}) {
  const tasks = sampleTasks();
  const patches: { id: string; body: unknown }[] = [];
  server.use(
    meHandler(),
    http.get(`${API}/tasks`, () => HttpResponse.json(pageOf(tasks))),
    http.patch(`${API}/tasks/:id/status`, async ({ params, request }) => {
      const body = (await request.json()) as { status: string };
      patches.push({ id: String(params['id']), body });
      if (failPatch) {
        return HttpResponse.json({ message: 'This action is unauthorized.' }, { status: 403 });
      }
      const task = tasks.find((entry) => String(entry.id) === params['id']);
      if (task) task.status = body.status;
      return HttpResponse.json({
        success: true,
        message: 'ok',
        data: { id: Number(params['id']) },
      });
    }),
  );
  return { patches };
}

const column = (name: string) => screen.getByRole('region', { name });

describe('TasksView', () => {
  it('shows four empty columns for an account without tasks', async () => {
    server.use(
      meHandler(),
      http.get(`${API}/tasks`, () => HttpResponse.json(emptyTasksResponse)),
    );
    renderWithRouter(<TasksView />);
    expect(await screen.findAllByText('No tasks here yet.')).toHaveLength(4);
    for (const name of ['To-do', 'In Progress', 'In Review', 'Completed Tasks']) {
      expect(column(name)).toBeInTheDocument();
    }
  });

  it('puts each task in the column of its status with its details', async () => {
    useTaskServer();
    renderWithRouter(<TasksView />);
    const todo = await screen.findByRole('region', { name: 'To-do' });
    expect(within(todo).getByText('Create wireframes')).toBeInTheDocument();
    expect(within(todo).getByText('High')).toBeInTheDocument();
    expect(within(todo).getByText('Initial layout for the main page')).toBeInTheDocument();
    expect(within(todo).getByText('Sara Ali')).toBeInTheDocument();
    expect(within(todo).getByText('8 attachments')).toBeInTheDocument();
    expect(within(todo).getByText('Due Dec 12, 2026')).toBeInTheDocument();
    expect(within(column('In Progress')).getByText('Chat prototype')).toBeInTheDocument();
    expect(within(column('In Review')).getByText('Accessibility audit')).toBeInTheDocument();
    expect(within(column('Completed Tasks')).getByText('Login screen')).toBeInTheDocument();
    expect(within(column('In Review')).getByText('Unassigned')).toBeInTheDocument();
  });

  it('searches, filters by project and shows only my tasks', async () => {
    useTaskServer();
    renderWithRouter(<TasksView />);
    await screen.findByText('Create wireframes');

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search tasks' }), 'chat');
    expect(screen.queryByText('Create wireframes')).not.toBeInTheDocument();
    expect(screen.getByText('Chat prototype')).toBeInTheDocument();
    await userEvent.clear(screen.getByRole('searchbox', { name: 'Search tasks' }));

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Filter by project' }),
      'SepetGo',
    );
    expect(screen.queryByText('Chat prototype')).not.toBeInTheDocument();
    expect(screen.getByText('Login screen')).toBeInTheDocument();
    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Filter by project' }),
      'All projects',
    );

    const mine = screen.getByRole('button', { name: 'My tasks' });
    await userEvent.click(mine);
    expect(mine).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByText('Chat prototype')).not.toBeInTheDocument();
    expect(screen.getByText('Create wireframes')).toBeInTheDocument();
    expect(screen.getByText('Login screen')).toBeInTheDocument();
  });

  it('reads the filters from the address and writes changes back to it', async () => {
    useTaskServer();
    const { router } = renderWithRouter(<TasksView />, { initialPath: '/?project=2&mine=true' });
    await screen.findByText('Login screen');
    expect(screen.queryByText('Create wireframes')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'My tasks' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await userEvent.click(screen.getByRole('button', { name: 'My tasks' }));
    await waitFor(() => expect(router.state.location.search).toEqual({ project: 2 }));
    expect(await screen.findByText('Accessibility audit')).toBeInTheDocument();
  });

  it('moves a task with the "Move to" select and tells the server', async () => {
    const { patches } = useTaskServer();
    renderWithRouter(<TasksView />);
    await screen.findByText('Create wireframes');
    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Move "Create wireframes" to' }),
      'In Review',
    );
    await waitFor(() =>
      expect(within(column('In Review')).getByText('Create wireframes')).toBeInTheDocument(),
    );
    expect(patches).toEqual([{ id: '1', body: { status: 'In Review' } }]);
    expect(within(column('To-do')).queryByText('Create wireframes')).not.toBeInTheDocument();
  });

  it('moves a task dropped onto another column', async () => {
    const { patches } = useTaskServer();
    renderWithRouter(<TasksView />);
    const card = (await screen.findByText('Chat prototype')).closest('article');
    if (!card) throw new Error('card not found');
    const dataTransfer = { setData: () => undefined, effectAllowed: 'move' };
    fireEvent.dragStart(card, { dataTransfer });
    fireEvent.drop(column('Completed Tasks'), { dataTransfer });
    await waitFor(() =>
      expect(within(column('Completed Tasks')).getByText('Chat prototype')).toBeInTheDocument(),
    );
    expect(patches).toEqual([{ id: '2', body: { status: 'Completed' } }]);
  });

  it('puts the card back and explains when the server refuses the move', async () => {
    useTaskServer({ failPatch: true });
    renderWithRouter(<TasksView />);
    await screen.findByText('Create wireframes');
    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Move "Create wireframes" to' }),
      'Completed',
    );
    expect(
      await screen.findByText('We could not move that task. It was put back where it was.'),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(within(column('To-do')).getByText('Create wireframes')).toBeInTheDocument(),
    );
  });

  it('loads every page and warns when the board is capped', async () => {
    const requested: string[] = [];
    server.use(
      meHandler(),
      http.get(`${API}/tasks`, ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page'));
        requested.push(String(page));
        return HttpResponse.json(
          pageOf([taskDto(page, `Task ${page}`, 'Pending', 'Low')], page, 12),
        );
      }),
    );
    renderWithRouter(<TasksView />);
    expect(await screen.findByText('Task 10')).toBeInTheDocument();
    expect(screen.queryByText('Task 11')).not.toBeInTheDocument();
    expect(requested.sort((a, b) => Number(a) - Number(b))).toEqual(
      Array.from({ length: 10 }, (_, index) => String(index + 1)),
    );
    expect(screen.getByText(/Showing the first 150 tasks/)).toBeInTheDocument();
  });

  it('fixes the board to one project when given a project id', async () => {
    useTaskServer();
    renderWithRouter(<TasksView projectId={2} />);
    await screen.findByText('Login screen');
    expect(screen.queryByText('Create wireframes')).not.toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'Filter by project' })).not.toBeInTheDocument();
  });

  it('shows an error with a retry that recovers', async () => {
    let calls = 0;
    server.use(
      meHandler(),
      http.get(`${API}/tasks`, () => {
        calls += 1;
        return calls === 1
          ? HttpResponse.json({ message: 'Server Error' }, { status: 500 })
          : HttpResponse.json(pageOf(sampleTasks()));
      }),
    );
    renderWithRouter(<TasksView />);
    expect(await screen.findByText('We could not load the tasks.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Create wireframes')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    useTaskServer();
    const { container } = renderWithRouter(<TasksView />);
    await screen.findByText('Create wireframes');
    await expectNoA11yViolations(container);
  });
});
