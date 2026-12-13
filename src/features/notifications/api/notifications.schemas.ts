import { z } from 'zod';
import { lenientItems } from '@/shared/lib/lenient-items';

/**
 * NotificationResource from the OpenAPI: `id` is a string; `type`, `title` and `message` have no
 * declared type there, so a non-text value is dropped by the lenient list instead of failing the page.
 * `data` (an untyped array) is not used.
 */
export const notificationSchema = z
  .object({
    id: z.string(),
    type: z.string().nullish(),
    title: z.string(),
    message: z.string(),
    is_read: z.boolean(),
    read_at: z.string().nullable(),
    created_at: z.string().nullable(),
  })
  .transform((dto) => ({
    id: dto.id,
    type: dto.type ?? null,
    title: dto.title,
    message: dto.message,
    isRead: dto.is_read,
    createdAt: dto.created_at,
  }));
export type AppNotification = z.output<typeof notificationSchema>;

/** GET /notifications: `data` is the array itself (the `meta` next to it is not used). */
export const notificationListSchema = lenientItems(notificationSchema);

/** GET /notifications/unread-count: `data = { unread_count }`. */
export const unreadCountSchema = z
  .object({ unread_count: z.number().int().min(0) })
  .transform((dto) => dto.unread_count);

/** POST /notifications/mark-all-read: `data = { marked_count }`. */
export const markAllSchema = z.object({ marked_count: z.number().int().min(0) });

/** DELETE answers `data: null`. */
export const emptySchema = z.null();
