import { z } from 'zod';

/** UserResource DTO (API, snake_case) -> User domain model. Unused fields are dropped. */
const userSchema = z
  .object({
    id: z.number(),
    name: z.string(),
    email: z.string(),
    job_title: z.string().nullable(),
    avatar_url: z.string().nullable(),
    available_status: z.enum(['available', 'busy', 'away', 'offline']),
    roles: z.array(z.string()).optional(),
    current_project: z.object({ id: z.number(), name: z.string() }).nullable().optional(),
  })
  .transform((dto) => ({
    id: dto.id,
    name: dto.name,
    email: dto.email,
    jobTitle: dto.job_title,
    avatarUrl: dto.avatar_url,
    availableStatus: dto.available_status,
    roles: dto.roles ?? [],
    currentProject: dto.current_project ?? null,
  }));

export const authTokenSchema = z
  .object({ user: userSchema, token: z.string().min(1), token_type: z.literal('Bearer') })
  .transform((dto) => ({ user: dto.user, token: dto.token }));

export const currentUserSchema = z
  .object({
    user: userSchema,
    stats: z.object({
      completed_tasks: z.number(),
      total_tasks: z.number(),
      hours_worked: z.number(),
    }),
  })
  .transform((dto) => ({
    user: dto.user,
    stats: {
      completedTasks: dto.stats.completed_tasks,
      totalTasks: dto.stats.total_tasks,
      hoursWorked: dto.stats.hours_worked,
    },
  }));

export const forgotPasswordSchema = z
  .object({ expires_in_minutes: z.number() })
  .transform((dto) => ({ expiresInMinutes: dto.expires_in_minutes }));

export const emptyDataSchema = z.null();
