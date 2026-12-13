import { http, HttpResponse } from 'msw';
import { getDb, saveDb } from '../db';
import { authenticate, BASE, fail, forcedError, ok, paginate, wait } from '../api';
import { notificationDto } from '../dto';
import type { MockNotification } from '../types';

const PER_PAGE = 15;

const mine = (userId: number) =>
  getDb()
    .notifications.filter((notification) => notification.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
const unreadOf = (items: readonly MockNotification[]) =>
  items.filter((notification) => notification.readAt === null).length;

/** Every notification belongs to one user; another user's id answers 404, like the real API. */
function findOwn(userId: number, id: string) {
  return getDb().notifications.find(
    (notification) => notification.id === id && notification.userId === userId,
  );
}

export const notificationHandlers = [
  // Unlike the other lists, `meta` sits next to `data` (and carries `unread_count`).
  http.get(`${BASE}/notifications`, async ({ request }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const failure = forcedError();
    if (failure) return failure;
    const items = mine(auth.user.id);
    const page = paginate(items, request, PER_PAGE);
    return HttpResponse.json({
      success: true,
      message: 'Notifications retrieved successfully.',
      data: page.data.map(notificationDto),
      meta: { ...page.meta, unread_count: unreadOf(items) },
    });
  }),

  http.get(`${BASE}/notifications/unread-count`, async ({ request }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const failure = forcedError();
    if (failure) return failure;
    return ok(
      { unread_count: unreadOf(mine(auth.user.id)) },
      'Unread count retrieved successfully.',
    );
  }),

  http.post(`${BASE}/notifications/mark-all-read`, async ({ request }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const unread = mine(auth.user.id).filter((notification) => notification.readAt === null);
    const now = new Date().toISOString();
    for (const notification of unread) notification.readAt = now;
    saveDb();
    return ok({ marked_count: unread.length }, 'All notifications marked as read.');
  }),

  http.patch(`${BASE}/notifications/:id/read`, async ({ request, params }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const notification = findOwn(auth.user.id, String(params['id']));
    if (!notification) return fail(404, 'Notification not found.');
    notification.readAt ??= new Date().toISOString();
    saveDb();
    return ok(notificationDto(notification), 'Notification marked as read successfully.');
  }),

  http.delete(`${BASE}/notifications/:id`, async ({ request, params }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const notification = findOwn(auth.user.id, String(params['id']));
    if (!notification) return fail(404, 'Notification not found.');
    const db = getDb();
    db.notifications = db.notifications.filter((candidate) => candidate !== notification);
    saveDb();
    return ok(null, 'Notification deleted successfully.');
  }),
];
