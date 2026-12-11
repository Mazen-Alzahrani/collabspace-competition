import { z } from 'zod';
import { lenientItems } from '@/shared/lib/lenient-items';

/**
 * GET /dashboard (DTO, snake_case) -> domain model.
 * Confirmed against the real server: `overview.tasks`, `project_overview` and the section
 * wrappers. Item shapes come from the OpenAPI Dashboard*Resource schemas, so items are parsed
 * leniently (a bad item is logged and skipped, never fatal). Only fields the UI uses are parsed.
 */

/** The spec is inconsistent about counts (string | integer), so accept both. */
const count = z.coerce.number();
const ref = z.object({ id: z.number(), name: z.string() });

const person = z
  .object({ id: z.number(), name: z.string(), avatar_url: z.string().nullish() })
  .transform((dto) => ({ id: dto.id, name: dto.name, avatarUrl: dto.avatar_url ?? null }));

const priority = z.enum(['Low', 'Medium', 'High', 'Critical']);
const taskStatus = z.enum(['Pending', 'In Progress', 'In Review', 'Completed']);

const project = z
  .object({
    id: z.number(),
    name: z.string(),
    progress: count,
    tasks_total: count.nullish(),
    tasks_completed: count.nullish(),
  })
  .transform((dto) => ({
    id: dto.id,
    name: dto.name,
    progress: dto.progress,
    tasksTotal: dto.tasks_total ?? null,
    tasksCompleted: dto.tasks_completed ?? null,
  }));

const task = z
  .object({
    id: z.number(),
    name: z.string(),
    priority,
    status: taskStatus,
    due_date: z.string().nullish(),
    project: ref.nullish(),
  })
  .transform((dto) => ({
    id: dto.id,
    name: dto.name,
    priority: dto.priority,
    status: dto.status,
    dueDate: dto.due_date ?? null,
    projectName: dto.project?.name ?? null,
  }));

const team = z
  .object({
    id: z.number(),
    name: z.string(),
    description: z.string().nullish(),
    members_count: count,
    projects_count: count,
  })
  .transform((dto) => ({
    id: dto.id,
    name: dto.name,
    membersCount: dto.members_count,
    projectsCount: dto.projects_count,
  }));

const meeting = z
  .object({
    id: z.number(),
    title: z.string(),
    date: z.string(),
    start_time: z.string(),
    end_time: z.string(),
    participants: z.array(person).nullish(),
  })
  .transform((dto) => ({
    id: dto.id,
    title: dto.title,
    date: dto.date,
    startTime: dto.start_time,
    endTime: dto.end_time,
    participants: dto.participants ?? [],
  }));

const file = z
  .object({
    id: z.number(),
    name: z.string(),
    mime_type: z.string().nullish(),
    file_size_formatted: z.string().nullish(),
    uploaded_by: ref.nullish(),
    created_at: z.string().nullish(),
  })
  .transform((dto) => ({
    id: dto.id,
    name: dto.name,
    sizeLabel: dto.file_size_formatted ?? null,
    uploadedBy: dto.uploaded_by?.name ?? null,
    createdAt: dto.created_at ?? null,
  }));

/** `{ items, pagination: { total } }` wrapper used by most sections. */
function section<S extends z.ZodType>(item: S) {
  return z
    .object({ items: lenientItems(item), pagination: z.object({ total: count }) })
    .transform((dto) => ({ items: dto.items, total: dto.pagination.total }));
}

const taskOverview = z.object({
  total: count,
  pending: count,
  in_progress: count,
  completed: count,
  pending_percentage: count,
  in_progress_percentage: count,
  completed_percentage: count,
  completion_rate: count,
  overdue: count,
});

const chartPoint = z
  .object({
    label: z.string(),
    projects: count.default(0),
    created_tasks: count.default(0),
    completed_tasks: count.default(0),
  })
  .transform((dto) => ({
    label: dto.label,
    projects: dto.projects,
    created: dto.created_tasks,
    completed: dto.completed_tasks,
  }));

export const dashboardSchema = z
  .object({
    overview: z.object({ tasks: taskOverview }),
    project_overview: z.object({ period: z.string(), data: lenientItems(chartPoint) }),
    active_projects: section(project),
    tasks: section(task),
    teams: section(team),
    upcoming_meetings: z.object({ items: lenientItems(meeting) }),
    recent_files: section(file),
  })
  .transform((dto) => {
    const stats = dto.overview.tasks;
    return {
      taskStats: {
        total: stats.total,
        pending: stats.pending,
        inProgress: stats.in_progress,
        completed: stats.completed,
        pendingPercent: stats.pending_percentage,
        inProgressPercent: stats.in_progress_percentage,
        completedPercent: stats.completed_percentage,
        completionRate: stats.completion_rate,
        overdue: stats.overdue,
      },
      chart: { period: dto.project_overview.period, points: dto.project_overview.data },
      activeProjects: dto.active_projects,
      tasks: dto.tasks,
      teams: dto.teams,
      upcomingMeetings: dto.upcoming_meetings.items,
      recentFiles: dto.recent_files,
    };
  });

export type DashboardData = z.output<typeof dashboardSchema>;
export type DashboardProject = DashboardData['activeProjects']['items'][number];
export type DashboardTask = DashboardData['tasks']['items'][number];
export type DashboardTeam = DashboardData['teams']['items'][number];
export type DashboardMeeting = DashboardData['upcomingMeetings'][number];
export type DashboardFile = DashboardData['recentFiles']['items'][number];
export type ChartPoint = DashboardData['chart']['points'][number];
