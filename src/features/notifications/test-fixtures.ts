export const API = 'http://localhost/api/v1';

/** Now, in the tests (UTC), so relative times are stable. */
export const NOW = new Date('2026-12-13T10:00:00Z');

export interface ApiNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  data: unknown[];
  is_read: boolean;
  read_at: string | null;
  created_at: string | null;
}

/** A NotificationResource as the OpenAPI describes it. */
export const apiNotification = (
  overrides: Partial<ApiNotification> & Pick<ApiNotification, 'id'>,
): ApiNotification => ({
  type: 'task',
  title: 'New task assigned',
  message: 'You were assigned "User Research".',
  data: [],
  is_read: false,
  read_at: null,
  created_at: '2026-12-13T05:00:00.000000Z',
  ...overrides,
});

export const listResponse = (items: ApiNotification[]) => ({
  success: true,
  message: 'Notifications retrieved successfully.',
  data: items,
  meta: {
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: items.length,
    unread_count: items.filter((item) => !item.is_read).length,
  },
});
