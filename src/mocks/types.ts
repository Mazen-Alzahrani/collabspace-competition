/** Plain data model of the demo database (the mock "server"). Not the API shapes: see dto.ts. */
export type Role = 'Administrator' | 'Project Manager' | 'Team Member';
export type ProjectStatus = 'Pending' | 'In Progress' | 'On Hold' | 'Completed' | 'Cancelled';
export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type TaskStatus = 'Pending' | 'In Progress' | 'In Review' | 'Completed';

export interface MockUser {
  id: number;
  name: string;
  email: string;
  password: string;
  jobTitle: string;
  role: Role;
  about: string | null;
  phone: string | null;
  yearsOfExperience: number;
  /** A small data URL: the demo keeps uploads in the browser's storage. */
  avatarUrl: string | null;
  availableStatus: 'available' | 'busy' | 'away' | 'offline';
  currentProjectId: number | null;
  createdAt: string;
}

export interface MockProject {
  id: number;
  name: string;
  description: string | null;
  status: ProjectStatus;
  priority: Priority;
  /** ISO date-time */
  startDate: string;
  /** ISO date-time */
  deadline: string;
  createdBy: number;
  createdAt: string;
  teamIds: number[];
  memberIds: number[];
}

export interface MockTask {
  id: number;
  name: string;
  description: string | null;
  projectId: number;
  assigneeId: number | null;
  priority: Priority;
  status: TaskStatus;
  /** yyyy-mm-dd or null */
  dueDate: string | null;
  createdAt: string;
  completedAt: string | null;
}

interface MockTeam {
  id: number;
  name: string;
  description: string;
  memberIds: number[];
}

export interface MockMeeting {
  id: number;
  title: string;
  /** yyyy-mm-dd */
  date: string;
  /** HH:mm:ss */
  startTime: string;
  endTime: string;
  projectId: number;
  link: string;
  description: string | null;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  createdBy: number;
  participantIds: number[];
}

export interface MockNotification {
  /** A string, like the real API's notification ids. */
  id: string;
  userId: number;
  type: 'task' | 'meeting' | 'project';
  title: string;
  message: string;
  createdAt: string;
  readAt: string | null;
}

export interface MockFile {
  id: number;
  name: string;
  mimeType: string;
  /** Only the size is kept: the demo does not store file contents (browser storage is small). */
  sizeBytes: number;
  projectId: number | null;
  uploadedBy: number;
  createdAt: string;
}

export interface MockDb {
  version: number;
  users: MockUser[];
  projects: MockProject[];
  tasks: MockTask[];
  teams: MockTeam[];
  meetings: MockMeeting[];
  files: MockFile[];
  notifications: MockNotification[];
  nextIds: { user: number; project: number; task: number; meeting: number; file: number };
}
