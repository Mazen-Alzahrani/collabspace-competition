import { http } from 'msw';
import { getDb } from '../db';
import { authenticate, BASE, forcedError, ok, wait } from '../api';
import { findUser, formatBytes, progressOf, tasksOf, taskDto } from '../dto';
import type { MockDb } from '../types';

const DAY = 86_400_000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface Bucket {
  label: string;
  from: number;
  to: number;
}

const startOfDay = (time: number) => {
  const date = new Date(time);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
};

function months(now: Date, count: number): Bucket[] {
  return Array.from({ length: count }, (_, index) => {
    const first = new Date(now.getFullYear(), now.getMonth() - (count - 1 - index), 1);
    const next = new Date(first.getFullYear(), first.getMonth() + 1, 1);
    return {
      label: `${MONTHS[first.getMonth()]} ${first.getFullYear()}`,
      from: first.getTime(),
      to: next.getTime(),
    };
  });
}

function days(now: Date, count: number, step: number): Bucket[] {
  const today = startOfDay(now.getTime());
  return Array.from({ length: count }, (_, index) => {
    const from = today - (count - 1 - index) * step * DAY;
    const date = new Date(from);
    return {
      label: `${MONTHS[date.getMonth()]} ${date.getDate()}`,
      from,
      to: from + step * DAY,
    };
  });
}

function buckets(period: string, now: Date): Bucket[] {
  switch (period) {
    case '6_months':
      return months(now, 6);
    case '3_months':
      return months(now, 3);
    case '30_days':
      return days(now, 6, 5);
    case '7_days':
      return days(now, 7, 1);
    default: {
      // "year": January to December of the current year
      return months(new Date(now.getFullYear(), 11, 1), 12);
    }
  }
}

const within = (iso: string | null, bucket: Bucket) => {
  if (!iso) return false;
  const time = new Date(iso).getTime();
  return time >= bucket.from && time < bucket.to;
};

function chart(db: MockDb, period: string, now: Date) {
  return buckets(period, now).map((bucket) => ({
    label: bucket.label,
    projects: db.projects.filter((project) => within(project.createdAt, bucket)).length,
    created_tasks: db.tasks.filter((task) => within(task.createdAt, bucket)).length,
    completed_tasks: db.tasks.filter((task) => within(task.completedAt, bucket)).length,
  }));
}

/** Scheduled meetings from today on, soonest first (what the dashboard card lists). */
function upcomingMeetings(db: MockDb) {
  const today = new Date().toISOString().slice(0, 10);
  return db.meetings
    .filter((meeting) => meeting.status === 'Scheduled' && meeting.date >= today)
    .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`));
}

const percent = (part: number, total: number) =>
  total === 0 ? 0 : Math.round((part / total) * 100);
const section = (items: unknown[], total = items.length, perPage = 5) => ({
  items,
  pagination: { current_page: 1, per_page: perPage, total },
});
const person = (db: MockDb, id: number) => {
  const user = findUser(db, id);
  return user ? [{ id: user.id, name: user.name, avatar_url: null }] : [];
};

export const dashboardHandlers = [
  http.get(`${BASE}/dashboard`, async ({ request }) => {
    await wait();
    const auth = authenticate(request);
    if (!auth.ok) return auth.response;
    const failure = forcedError();
    if (failure) return failure;

    const db = getDb();
    const now = new Date();
    const period = new URL(request.url).searchParams.get('period') ?? 'year';
    const today = startOfDay(now.getTime());
    const count = (status: string) => db.tasks.filter((task) => task.status === status).length;
    const total = db.tasks.length;
    const overdue = db.tasks.filter(
      (task) =>
        task.status !== 'Completed' &&
        task.dueDate !== null &&
        new Date(task.dueDate).getTime() < today,
    ).length;

    const active = db.projects.filter((project) => project.status === 'In Progress');
    const upcomingTasks = db.tasks
      .filter((task) => task.status !== 'Completed')
      .sort((a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999'));

    return ok({
      overview: {
        projects: {
          total: db.projects.length,
          active: active.length,
          completed: db.projects.filter((project) => project.status === 'Completed').length,
          average_progress: percent(
            db.projects.reduce((sum, project) => sum + progressOf(project), 0),
            db.projects.length * 100,
          ),
        },
        tasks: {
          total,
          pending: count('Pending'),
          in_progress: count('In Progress'),
          in_review: count('In Review'),
          completed: count('Completed'),
          pending_percentage: percent(count('Pending'), total),
          in_progress_percentage: percent(count('In Progress'), total),
          in_review_percentage: percent(count('In Review'), total),
          completed_percentage: percent(count('Completed'), total),
          overdue,
          completion_rate: percent(count('Completed'), total),
        },
        meetings: { upcoming_count: upcomingMeetings(db).length },
        teams: { total: db.teams.length },
      },
      project_overview: {
        period,
        data: chart(db, period, now),
      },
      active_projects: section(
        active.slice(0, 5).map((project) => {
          const tasks = tasksOf(project);
          return {
            id: project.id,
            name: project.name,
            progress: progressOf(project),
            tasks_total: tasks.length,
            tasks_completed: tasks.filter((task) => task.status === 'Completed').length,
          };
        }),
        active.length,
      ),
      tasks: section(upcomingTasks.slice(0, 5).map(taskDto), upcomingTasks.length),
      teams: section(
        db.teams.map((team) => ({
          id: team.id,
          name: team.name,
          description: team.description,
          members_count: String(team.memberIds.length),
          projects_count: db.projects.filter((project) => project.teamIds.includes(team.id)).length,
        })),
        db.teams.length,
        10,
      ),
      upcoming_meetings: {
        items: upcomingMeetings(db).map((meeting) => ({
          id: meeting.id,
          title: meeting.title,
          date: meeting.date,
          start_time: meeting.startTime,
          end_time: meeting.endTime,
          participants: meeting.participantIds.flatMap((id) => person(db, id)),
        })),
      },
      recent_files: section(
        [...db.files]
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .slice(0, 5)
          .map((file) => ({
            id: file.id,
            name: file.name,
            mime_type: file.mimeType,
            file_size_formatted: formatBytes(file.sizeBytes),
            uploaded_by: person(db, file.uploadedBy)[0] ?? null,
            created_at: file.createdAt,
          })),
      ),
    });
  }),
];
