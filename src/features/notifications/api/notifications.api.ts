import { http } from '@/shared/api/http';
import {
  emptySchema,
  markAllSchema,
  notificationListSchema,
  notificationSchema,
  unreadCountSchema,
} from './notifications.schemas';

const withSignal = (signal?: AbortSignal) => ({ ...(signal && { signal }) });

export const notificationsApi = {
  /** Only the first page: the http client returns `data`, and the page count lives in `meta`. */
  list: (signal?: AbortSignal) =>
    http.get('/notifications', notificationListSchema, withSignal(signal)),
  unreadCount: (signal?: AbortSignal) =>
    http.get('/notifications/unread-count', unreadCountSchema, withSignal(signal)),
  markRead: (id: string) =>
    http.patch(`/notifications/${encodeURIComponent(id)}/read`, notificationSchema),
  markAllRead: () => http.post('/notifications/mark-all-read', markAllSchema),
  remove: (id: string) => http.delete(`/notifications/${encodeURIComponent(id)}`, emptySchema),
};
