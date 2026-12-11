import { z } from 'zod';
import { lenientItems } from '@/shared/lib/lenient-items';

/** The API documents some numbers as string | integer; accept both. */
const count = z.coerce.number();

/**
 * List item. Shape taken from the OpenAPI `Project` schema (not yet seen with real data,
 * because the test account has no projects), so items are parsed one by one.
 * `status` and `priority` stay plain strings: an unknown value is shown as-is instead of hiding the project.
 */
const projectListItemSchema = z
  .object({
    id: z.number(),
    name: z.string(),
    description: z.string().nullish(),
    start_date: z.string(),
    deadline: z.string(),
    priority: z.string(),
    status: z.string(),
    progress_percentage: count.nullish(),
  })
  .transform((dto) => ({
    id: dto.id,
    name: dto.name,
    description: dto.description ?? null,
    startDate: dto.start_date,
    deadline: dto.deadline,
    priority: dto.priority,
    status: dto.status,
    progress: dto.progress_percentage ?? 0,
  }));
export type ProjectListItem = z.output<typeof projectListItemSchema>;

/** Laravel resource collection (confirmed against the real server): data.data[] + data.meta. */
export const projectListSchema = z
  .object({
    data: lenientItems(projectListItemSchema),
    meta: z.object({
      current_page: z.number(),
      last_page: z.number(),
      per_page: z.number(),
      total: z.number(),
    }),
  })
  .transform((dto) => ({
    items: dto.data,
    page: dto.meta.current_page,
    lastPage: dto.meta.last_page,
    perPage: dto.meta.per_page,
    total: dto.meta.total,
  }));
export type ProjectList = z.output<typeof projectListSchema>;

const memberSchema = z
  .object({
    id: z.number(),
    name: z.string(),
    email: z.string(),
    avatar_url: z.string().nullish(),
    job_title: z.string().nullish(),
    role: z.string(),
  })
  .transform((dto) => ({
    id: dto.id,
    name: dto.name,
    email: dto.email,
    avatarUrl: dto.avatar_url ?? null,
    jobTitle: dto.job_title ?? null,
    role: dto.role,
  }));
export type ProjectMember = z.output<typeof memberSchema>;

const teamRefSchema = z.object({ id: z.number(), name: z.string() });

/** GET /projects/{id} -> OpenAPI `ProjectOverviewResource` (also the POST /projects response). */
export const projectDetailSchema = z
  .object({
    id: z.number(),
    name: z.string(),
    description: z.string().nullish(),
    status: z.string(),
    priority: z.string(),
    progress_percentage: count.nullish(),
    due_date_indicator: z.object({
      start_date: z.string(),
      deadline: z.string(),
      total_days: count.nullish(),
      days_remaining: count,
      is_overdue: z.boolean(),
    }),
    tasks_statistics: z.object({
      total: count,
      pending: count,
      in_progress: count,
      in_review: count,
      completed: count,
      completion_rate: count,
    }),
    counts: z.object({
      files: count,
      meetings: count,
      messages: count,
      teams: count,
      direct_members: count,
    }),
    teams: lenientItems(teamRefSchema).nullish(),
    direct_members: lenientItems(memberSchema).nullish(),
  })
  .transform((dto) => ({
    id: dto.id,
    name: dto.name,
    description: dto.description ?? null,
    status: dto.status,
    priority: dto.priority,
    progress: dto.progress_percentage ?? dto.tasks_statistics.completion_rate,
    due: {
      startDate: dto.due_date_indicator.start_date,
      deadline: dto.due_date_indicator.deadline,
      daysRemaining: dto.due_date_indicator.days_remaining,
      isOverdue: dto.due_date_indicator.is_overdue,
    },
    tasks: {
      total: dto.tasks_statistics.total,
      pending: dto.tasks_statistics.pending,
      inProgress: dto.tasks_statistics.in_progress,
      inReview: dto.tasks_statistics.in_review,
      completed: dto.tasks_statistics.completed,
      completionRate: dto.tasks_statistics.completion_rate,
    },
    counts: dto.counts,
    teams: dto.teams ?? [],
    members: dto.direct_members ?? [],
  }));
export type ProjectDetail = z.output<typeof projectDetailSchema>;

/** GET /projects/{id}/teams -> `ProjectTeamProgressResource[]` (spec only; members are not parsed). */
const teamProgressSchema = z
  .object({
    id: z.number(),
    name: z.string(),
    completion_percentage: count,
    total_tasks: count,
    completed_tasks: count,
  })
  .transform((dto) => ({
    id: dto.id,
    name: dto.name,
    completion: dto.completion_percentage,
    totalTasks: dto.total_tasks,
    completedTasks: dto.completed_tasks,
  }));
export const projectTeamsSchema = lenientItems(teamProgressSchema);
export type ProjectTeamProgress = z.output<typeof teamProgressSchema>;

/** After creating we only need the new id; the rest of the (unverified) response is ignored. */
export const createdProjectSchema = z.object({ id: z.number() });
