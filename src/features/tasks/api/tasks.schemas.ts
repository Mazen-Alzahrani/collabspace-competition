import { z } from 'zod';
import { lenientItems } from '@/shared/lib/lenient-items';

const count = z.coerce.number();

/**
 * Task item. Shape taken from the OpenAPI `TaskResource` (not yet seen with real data: the
 * test account has no tasks), so items are parsed one by one. `status` and `priority` stay
 * plain strings; a task with an unknown status is kept out of the board columns, not dropped from the data.
 */
const taskSchema = z
  .object({
    id: z.number(),
    name: z.string(),
    description: z.string().nullish(),
    project_id: z.number().nullish(),
    project: z.object({ id: z.number(), name: z.string() }).nullish(),
    assigned_to: z.number().nullish(),
    assignee: z
      .object({ id: z.number(), name: z.string(), avatar_url: z.string().nullish() })
      .nullish(),
    priority: z.string(),
    status: z.string(),
    due_date: z.string().nullish(),
    attachments_count: count.nullish(),
  })
  .transform((dto) => ({
    id: dto.id,
    name: dto.name,
    description: dto.description ?? null,
    projectId: dto.project?.id ?? dto.project_id ?? null,
    projectName: dto.project?.name ?? null,
    assigneeId: dto.assignee?.id ?? dto.assigned_to ?? null,
    assignee: dto.assignee
      ? { id: dto.assignee.id, name: dto.assignee.name, avatarUrl: dto.assignee.avatar_url ?? null }
      : null,
    priority: dto.priority,
    status: dto.status,
    dueDate: dto.due_date ?? null,
    attachmentsCount: dto.attachments_count ?? 0,
  }));
export type Task = z.output<typeof taskSchema>;

/** Laravel resource collection (confirmed against the real server): data.data[] + data.meta. */
export const taskPageSchema = z
  .object({
    data: lenientItems(taskSchema),
    meta: z.object({ current_page: z.number(), last_page: z.number() }),
  })
  .transform((dto) => ({
    items: dto.data,
    page: dto.meta.current_page,
    lastPage: dto.meta.last_page,
  }));

/** For create / status change we only need to know the call worked; the response shape is unverified. */
export const taskAckSchema = z.object({ id: z.number() });
