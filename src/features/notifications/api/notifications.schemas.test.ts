import { describe, expect, it } from 'vitest';
import { apiNotification } from '../test-fixtures';
import {
  markAllSchema,
  notificationListSchema,
  notificationSchema,
  unreadCountSchema,
} from './notifications.schemas';

describe('notification schemas', () => {
  it('turns a NotificationResource into the domain shape', () => {
    expect(notificationSchema.parse(apiNotification({ id: 'a1', is_read: true }))).toEqual({
      id: 'a1',
      type: 'task',
      title: 'New task assigned',
      message: 'You were assigned "User Research".',
      isRead: true,
      createdAt: '2026-12-13T05:00:00.000000Z',
    });
  });

  it('accepts a missing type and a missing date', () => {
    const { type: _type, ...rest } = apiNotification({ id: 'a2', created_at: null });
    expect(notificationSchema.parse(rest)).toMatchObject({ type: null, createdAt: null });
  });

  it('skips an item it cannot read instead of failing the list', () => {
    const list = notificationListSchema.parse([
      apiNotification({ id: 'ok' }),
      { ...apiNotification({ id: 'bad' }), title: { en: 'object' } },
      { id: 7 },
    ]);
    expect(list.map((item) => item.id)).toEqual(['ok']);
  });

  it('reads the unread count and the marked count', () => {
    expect(unreadCountSchema.parse({ unread_count: 4 })).toBe(4);
    expect(unreadCountSchema.safeParse({ unread_count: -1 }).success).toBe(false);
    expect(markAllSchema.parse({ marked_count: 2 })).toEqual({ marked_count: 2 });
  });
});
