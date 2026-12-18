import { getDb } from './db';
import type {
  MockDb,
  MockFile,
  MockMeeting,
  MockNotification,
  MockProject,
  MockTask,
  MockUser,
} from './types';

/** Builders that turn the demo db into the API's snake_case response shapes. */

export const userDto = (user: MockUser) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  job_title: user.jobTitle,
  avatar_url: user.avatarUrl,
  available_status: user.availableStatus,
  roles: [user.role],
  current_project_id: user.currentProjectId,
  current_project: currentProjectOf(user),
  about: user.about,
  phone: user.phone,
  years_of_experience: user.yearsOfExperience,
  created_at: user.createdAt,
});

function currentProjectOf(user: MockUser) {
  const project = getDb().projects.find((candidate) => candidate.id === user.currentProjectId);
  return project ? { id: project.id, name: project.name } : null;
}

const person = (user: MockUser | undefined) =>
  user ? { id: user.id, name: user.name, avatar_url: null } : null;

export const findUser = (db: MockDb, id: number | null) => db.users.find((user) => user.id === id);

export function taskDto(task: MockTask) {
  const db = getDb();
  const project = db.projects.find((candidate) => candidate.id === task.projectId);
  return {
    id: task.id,
    name: task.name,
    description: task.description,
    project_id: task.projectId,
    project: project ? { id: project.id, name: project.name } : null,
    assigned_to: task.assigneeId,
    assignee: person(findUser(db, task.assigneeId)),
    priority: task.priority,
    status: task.status,
    status_label: task.status,
    due_date: task.dueDate,
    attachments_count: 0,
  };
}

export function meetingDto(meeting: MockMeeting) {
  const db = getDb();
  const project = db.projects.find((candidate) => candidate.id === meeting.projectId);
  const creator = findUser(db, meeting.createdBy);
  return {
    id: meeting.id,
    title: meeting.title,
    meeting_date: meeting.date,
    start_time: meeting.startTime,
    end_time: meeting.endTime,
    meeting_link: meeting.link,
    description: meeting.description,
    status: meeting.status,
    project_id: meeting.projectId,
    project: project ? { id: project.id, name: project.name } : null,
    created_by: meeting.createdBy,
    creator: creator ? { id: creator.id, name: creator.name, email: creator.email } : null,
    participants_count: meeting.participantIds.length,
    participants: meeting.participantIds.flatMap((id) => {
      const user = findUser(db, id);
      return user ? [person(user)] : [];
    }),
  };
}

export const tasksOf = (project: MockProject) =>
  getDb().tasks.filter((task) => task.projectId === project.id);

export function progressOf(project: MockProject): number {
  const tasks = tasksOf(project);
  if (tasks.length === 0) return 0;
  return Math.round(
    (tasks.filter((task) => task.status === 'Completed').length / tasks.length) * 100,
  );
}

export const projectListItem = (project: MockProject) => ({
  id: project.id,
  name: project.name,
  description: project.description,
  start_date: project.startDate,
  deadline: project.deadline,
  priority: project.priority,
  status: project.status,
  progress_percentage: progressOf(project),
  created_by: project.createdBy,
  created_at: project.createdAt,
  updated_at: project.createdAt,
});

const percent = (part: number, total: number) =>
  total === 0 ? 0 : Math.round((part / total) * 100);

export function projectDetail(project: MockProject) {
  const db = getDb();
  const tasks = tasksOf(project);
  const count = (status: string) => tasks.filter((task) => task.status === status).length;
  const total = tasks.length;
  const start = new Date(project.startDate).getTime();
  const end = new Date(project.deadline).getTime();
  const daysRemaining = Math.ceil((end - Date.now()) / 86_400_000);
  const creator = findUser(db, project.createdBy);
  return {
    ...projectListItem(project),
    due_date_indicator: {
      start_date: project.startDate.slice(0, 10),
      deadline: project.deadline.slice(0, 10),
      total_days: Math.max(1, Math.round((end - start) / 86_400_000)),
      days_remaining: Math.max(0, daysRemaining),
      is_overdue: daysRemaining < 0 && project.status !== 'Completed',
    },
    tasks_statistics: {
      total,
      pending: count('Pending'),
      in_progress: count('In Progress'),
      in_review: count('In Review'),
      completed: count('Completed'),
      completion_rate: percent(count('Completed'), total),
      pending_percentage: percent(count('Pending'), total),
      in_progress_percentage: percent(count('In Progress'), total),
      in_review_percentage: percent(count('In Review'), total),
      completed_percentage: percent(count('Completed'), total),
    },
    counts: {
      files: db.files.filter((file) => file.projectId === project.id).length,
      meetings: db.meetings.length,
      messages: 9,
      teams: String(project.teamIds.length),
      direct_members: project.memberIds.length,
    },
    teams: db.teams
      .filter((team) => project.teamIds.includes(team.id))
      .map((team) => ({ id: team.id, name: team.name })),
    direct_members: project.memberIds.flatMap((id) => {
      const user = findUser(db, id);
      return user
        ? [
            {
              id: user.id,
              name: user.name,
              email: user.email,
              avatar_url: null,
              job_title: user.jobTitle,
              role: 'Contributor',
            },
          ]
        : [];
    }),
    creator: creator ? { id: creator.id, name: creator.name, email: creator.email } : null,
  };
}

export const notificationDto = (notification: MockNotification) => ({
  id: notification.id,
  type: notification.type,
  title: notification.title,
  message: notification.message,
  data: [],
  is_read: notification.readAt !== null,
  read_at: notification.readAt,
  created_at: notification.createdAt,
});

/** "6.4 MB", like the API's `file_size_formatted`. */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** The API's `FileAttachmentResource`. */
export function fileDto(file: MockFile) {
  const db = getDb();
  const project = db.projects.find((candidate) => candidate.id === file.projectId);
  const uploader = findUser(db, file.uploadedBy);
  return {
    id: file.id,
    name: file.name,
    file_path: `uploads/${file.id}/${file.name}`,
    file_size: file.sizeBytes,
    file_size_formatted: formatBytes(file.sizeBytes),
    mime_type: file.mimeType,
    url: `/api/v1/files/${file.id}/download`,
    project_id: file.projectId,
    task_id: null,
    uploaded_by: uploader?.name ?? '',
    uploaded_by_id: file.uploadedBy,
    project: project ? { id: project.id, name: project.name } : null,
    task: null,
    uploader: uploader ? { id: uploader.id, name: uploader.name, email: uploader.email } : null,
    created_at: file.createdAt,
    updated_at: file.createdAt,
  };
}
