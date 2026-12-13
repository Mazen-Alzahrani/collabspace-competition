import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { server } from '@/test/msw/server';
import { renderWithRouter } from '@/test/test-utils';
import '../i18n';
import { API, apiNotification, listResponse, NOW, type ApiNotification } from '../test-fixtures';
import { NotificationsView } from './NotificationsView';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());

/** A tiny in-memory server: the list reflects what the buttons did. */
function serve(initial: ApiNotification[]) {
  let items = [...initial];
  const calls = { read: [] as string[], removed: [] as string[], markAll: 0 };
  server.use(
    http.get(`${API}/notifications`, () => HttpResponse.json(listResponse(items))),
    http.patch(`${API}/notifications/:id/read`, ({ params }) => {
      const id = String(params['id']);
      calls.read.push(id);
      items = items.map((item) => (item.id === id ? { ...item, is_read: true } : item));
      return HttpResponse.json({
        success: true,
        message: 'ok',
        data: items.find((i) => i.id === id),
      });
    }),
    http.post(`${API}/notifications/mark-all-read`, () => {
      calls.markAll += 1;
      const marked = items.filter((item) => !item.is_read).length;
      items = items.map((item) => ({ ...item, is_read: true }));
      return HttpResponse.json({ success: true, message: 'ok', data: { marked_count: marked } });
    }),
    http.delete(`${API}/notifications/:id`, ({ params }) => {
      calls.removed.push(String(params['id']));
      items = items.filter((item) => item.id !== String(params['id']));
      return HttpResponse.json({ success: true, message: 'ok', data: null });
    }),
  );
  return calls;
}

const two = [
  apiNotification({ id: 'a', title: 'Unread one' }),
  apiNotification({
    id: 'b',
    title: 'Read one',
    is_read: true,
    read_at: '2026-12-13T06:00:00Z',
    created_at: '2026-12-11T10:00:00Z',
  }),
];

describe('NotificationsView', () => {
  it('lists the notifications, newest as the API sends them, with how long ago', async () => {
    serve(two);
    renderWithRouter(<NotificationsView />);
    const list = await screen.findByRole('list', { name: 'Your notifications' });
    const [unread, read] = within(list).getAllByRole('listitem');
    expect(unread).toHaveTextContent('Unread: Unread one');
    expect(unread).toHaveTextContent('5 hours ago');
    expect(read).not.toHaveTextContent('Unread:');
    expect(read).toHaveTextContent('2 days ago');
  });

  it('marks one as read, and only unread ones offer it', async () => {
    const calls = serve(two);
    renderWithRouter(<NotificationsView />);
    expect(
      screen.queryByRole('button', { name: 'Mark as read: Read one' }),
    ).not.toBeInTheDocument();
    await userEvent.click(await screen.findByRole('button', { name: 'Mark as read: Unread one' }));
    await waitFor(() => expect(calls.read).toEqual(['a']));
    await waitFor(() =>
      expect(
        screen.queryByRole('button', { name: 'Mark as read: Unread one' }),
      ).not.toBeInTheDocument(),
    );
  });

  it('marks everything as read, then the button has nothing to do', async () => {
    const calls = serve(two);
    renderWithRouter(<NotificationsView />);
    await userEvent.click(await screen.findByRole('button', { name: 'Mark all as read' }));
    await waitFor(() => expect(calls.markAll).toBe(1));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Mark all as read' })).toBeDisabled(),
    );
  });

  it('deletes a notification', async () => {
    const calls = serve(two);
    renderWithRouter(<NotificationsView />);
    await userEvent.click(
      await screen.findByRole('button', { name: 'Delete notification: Read one' }),
    );
    await waitFor(() => expect(calls.removed).toEqual(['b']));
    await waitFor(() => expect(screen.queryByText('Read one')).not.toBeInTheDocument());
  });

  it('says so when there is nothing to show', async () => {
    serve([]);
    renderWithRouter(<NotificationsView />);
    expect(await screen.findByText('You are all caught up. Nothing new.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mark all as read' })).toBeDisabled();
  });

  it('shows an error with a retry that works', async () => {
    let fail = true;
    server.use(
      http.get(`${API}/notifications`, () =>
        fail
          ? HttpResponse.json({ message: 'x' }, { status: 500 })
          : HttpResponse.json(listResponse(two)),
      ),
    );
    renderWithRouter(<NotificationsView />);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not load your notifications.',
    );
    fail = false;
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Unread one')).toBeInTheDocument();
  });

  it('tells the user when an action fails and keeps the list', async () => {
    serve(two);
    server.use(
      http.patch(`${API}/notifications/:id/read`, () =>
        HttpResponse.json({ message: 'Not found' }, { status: 404 }),
      ),
    );
    renderWithRouter(<NotificationsView />);
    await userEvent.click(await screen.findByRole('button', { name: 'Mark as read: Unread one' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not update the notification. Try again.',
    );
    expect(screen.getByText('Unread one')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    serve(two);
    const { container } = renderWithRouter(<NotificationsView />);
    await screen.findByText('Unread one');
    await expectNoA11yViolations(container);
  });
});
