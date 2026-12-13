import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { server } from '@/test/msw/server';
import { renderWithRouter } from '@/test/test-utils';
import { API, pageOf, projectsForFormResponse, TODAY } from '../test-fixtures';
import { MeetingFormView } from './MeetingFormView';

const withProjects = () =>
  server.use(http.get(`${API}/projects`, () => HttpResponse.json(projectsForFormResponse)));

async function fillValid() {
  await userEvent.type(await screen.findByLabelText('Title'), '  Design review ');
  await screen.findByRole('option', { name: 'Alpha' });
  await userEvent.selectOptions(screen.getByLabelText('Project'), 'Alpha');
  await userEvent.type(screen.getByLabelText('Start time'), '14:00');
  await userEvent.type(screen.getByLabelText('End time'), '15:00');
  await userEvent.type(screen.getByLabelText('Meeting link'), 'https://meet.example.com/room');
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(TODAY);
});
afterEach(() => vi.useRealTimers());

describe('MeetingFormView', () => {
  it('starts on today and validates the required fields before sending anything', async () => {
    withProjects();
    renderWithRouter(<MeetingFormView />);
    await screen.findByRole('option', { name: 'Alpha' });
    expect(screen.getByLabelText('Date')).toHaveValue('2026-12-13');
    await userEvent.click(screen.getByRole('button', { name: 'Schedule meeting' }));
    expect(await screen.findByText('Enter a title.')).toBeInTheDocument();
    expect(screen.getByText('Choose a project.')).toBeInTheDocument();
    expect(screen.getByText('Choose a start time.')).toBeInTheDocument();
    expect(screen.getByText('Choose an end time.')).toBeInTheDocument();
    expect(screen.getByText('Enter the meeting link.')).toBeInTheDocument();
  });

  it('refuses an end time before the start time and a link that is not a web address', async () => {
    withProjects();
    renderWithRouter(<MeetingFormView />);
    await fillValid();
    await userEvent.clear(screen.getByLabelText('End time'));
    await userEvent.type(screen.getByLabelText('End time'), '13:00');
    await userEvent.clear(screen.getByLabelText('Meeting link'));
    await userEvent.type(screen.getByLabelText('Meeting link'), 'javascript:alert(1)');
    await userEvent.click(screen.getByRole('button', { name: 'Schedule meeting' }));
    expect(
      await screen.findByText('The end time must be after the start time.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Enter a web address that starts with http:// or https://.'),
    ).toBeInTheDocument();
  });

  it('creates the meeting and opens the week it falls in', async () => {
    withProjects();
    let body: unknown;
    server.use(
      http.post(`${API}/meetings`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(
          { success: true, message: 'ok', data: { id: 9 } },
          { status: 201 },
        );
      }),
    );
    const { router } = renderWithRouter(<MeetingFormView />);
    await fillValid();
    await userEvent.clear(screen.getByLabelText('Date'));
    await userEvent.type(screen.getByLabelText('Date'), '2026-12-22');
    await userEvent.click(screen.getByRole('button', { name: 'Schedule meeting' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/meetings'));
    expect(router.state.location.search).toEqual({ week: '2026-12-20' });
    expect(body).toEqual({
      title: 'Design review',
      project_id: 1,
      meeting_date: '2026-12-22',
      start_time: '14:00',
      end_time: '15:00',
      meeting_link: 'https://meet.example.com/room',
    });
  });

  it('shows server validation errors on the matching fields', async () => {
    withProjects();
    server.use(
      http.post(`${API}/meetings`, () =>
        HttpResponse.json(
          { message: 'Invalid', errors: { meeting_link: ['The meeting link is not reachable.'] } },
          { status: 422 },
        ),
      ),
    );
    renderWithRouter(<MeetingFormView />);
    await fillValid();
    await userEvent.click(screen.getByRole('button', { name: 'Schedule meeting' }));
    expect(await screen.findByText('The meeting link is not reachable.')).toBeInTheDocument();
    expect(screen.getByLabelText('Meeting link')).toHaveAttribute('aria-invalid', 'true');
  });

  it('explains a 403 from the server', async () => {
    withProjects();
    server.use(
      http.post(`${API}/meetings`, () =>
        HttpResponse.json({ message: 'This action is unauthorized.' }, { status: 403 }),
      ),
    );
    renderWithRouter(<MeetingFormView />);
    await fillValid();
    await userEvent.click(screen.getByRole('button', { name: 'Schedule meeting' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'You do not have permission to do this.',
    );
  });

  it('asks for a project first when there are none', async () => {
    server.use(http.get(`${API}/projects`, () => HttpResponse.json(pageOf([]))));
    renderWithRouter(<MeetingFormView />);
    expect(
      await screen.findByText('You need a project before you can schedule a meeting.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Schedule meeting' })).toBeDisabled();
  });

  it('has no accessibility violations', async () => {
    withProjects();
    const { container } = renderWithRouter(<MeetingFormView />);
    await screen.findByRole('option', { name: 'Alpha' });
    await expectNoA11yViolations(container);
  });
});
