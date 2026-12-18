import { DEMO_PASSWORD } from '@/shared/config/demo';
import type {
  MockDb,
  MockMeeting,
  MockNotification,
  MockProject,
  MockTask,
  Priority,
  ProjectStatus,
  Role,
  TaskStatus,
} from './types';

export const DB_VERSION = 5;
const HOUR = 3_600_000;
const DAY = 86_400_000;

const iso = (time: number) => new Date(time).toISOString();
const day = (time: number) => iso(time).slice(0, 10);

const PEOPLE: readonly [string, string, string, Role][] = [
  ['Layla Admin', 'admin@demo.com', 'Workspace Admin', 'Administrator'],
  ['Omar Manager', 'pm@demo.com', 'Project Manager', 'Project Manager'],
  ['Sara Member', 'member@demo.com', 'Product Designer', 'Team Member'],
  ['Khalid Dev', 'khalid@demo.com', 'Frontend Developer', 'Team Member'],
  ['Nora Tester', 'nora@demo.com', 'QA Engineer', 'Team Member'],
  ['Yousef Data', 'yousef@demo.com', 'Data Engineer', 'Team Member'],
  ['Huda Lead', 'huda@demo.com', 'Tech Lead', 'Team Member'],
];

const NOTIFICATIONS: readonly [MockNotification['type'], string, string, number, boolean][] = [
  // type, title, message, hours ago, already read
  ['task', 'New task assigned', 'You were assigned "User Research Analysis".', 2, false],
  ['meeting', 'Meeting starts soon', 'Daily Standup starts in 15 minutes.', 5, false],
  ['project', 'Project updated', 'The deadline of "Alpha" was moved by a week.', 27, false],
  ['task', 'Task completed', '"Design System Updates" was marked as completed.', 50, true],
  ['meeting', 'New meeting scheduled', 'Design Review was added to your calendar.', 76, true],
  ['project', 'You joined a project', 'You are now a member of "SepetGo".', 120, true],
];

const PROJECTS: readonly [string, string, ProjectStatus, Priority, number, number][] = [
  // name, description, status, priority, started N days ago, lasts N days
  [
    'Atlas Redesign',
    'Refresh the product look and the design system.',
    'In Progress',
    'High',
    60,
    120,
  ],
  ['Mobile App v2', 'Second major release of the mobile app.', 'In Progress', 'Critical', 45, 90],
  ['Customer Portal', 'Self-service portal for customers.', 'In Progress', 'Medium', 30, 100],
  ['Data Pipeline', 'Move reporting to a streaming pipeline.', 'On Hold', 'Medium', 80, 60],
  ['Marketing Site', 'New marketing website and blog.', 'Completed', 'Low', 140, 120],
  ['Internal Tools', 'Admin tools for the support team.', 'Pending', 'Low', -10, 80],
  ['Onboarding Flow', 'Shorter onboarding for new workspaces.', 'In Progress', 'High', 20, 45],
  ['Analytics Dashboard', 'Usage analytics for customers.', 'Cancelled', 'Medium', 100, 40],
];

const PDF = 'application/pdf';
const SHEET = 'application/vnd.ms-excel';
const PNG = 'image/png';

const FILES: readonly [string, string, number, number, number, number][] = [
  // name, mime type, bytes, project id, uploaded by (user id), hours ago
  ['Design mockups.pdf', PDF, 6_710_886, 1, 3, 1],
  ['UX_Research_Summary.pdf', PDF, 1_258_291, 1, 3, 24],
  ['Brand_Guidelines.pdf', PDF, 5_033_165, 1, 2, 120],
  ['Moodboard.png', PNG, 2_411_724, 1, 3, 150],
  ['Component_Inventory.xlsx', SHEET, 88_064, 1, 4, 200],
  ['Release_Checklist.xlsx', SHEET, 88_064, 2, 5, 48],
  ['API_Contract.pdf', PDF, 412_672, 2, 7, 72],
  ['Portal_Wireframes.pdf', PDF, 3_145_728, 3, 3, 96],
];

const TASK_NAMES = [
  'Create wireframes',
  'User research interviews',
  'Design the empty states',
  'Set up the CI pipeline',
  'Write the API contract',
  'Build the settings page',
  'Fix the date picker bug',
  'Add keyboard shortcuts',
  'Review accessibility',
  'Write release notes',
  'Migrate the legacy forms',
  'Load test the search',
  'Draft the launch plan',
  'Optimise image loading',
  'Update the onboarding copy',
  'Prepare the demo script',
];

const STATUS_CYCLE: readonly TaskStatus[] = [
  'Completed',
  'In Progress',
  'Pending',
  'In Review',
  'In Progress',
  'Completed',
  'Pending',
];
const MEETINGS: readonly [
  string,
  number,
  string,
  string,
  number,
  MockMeeting['status'],
  number[],
  string | null,
][] = [
  // title, days from today, from, to, project id, status, participant ids, description
  ['Daily Standup', 0, '09:30', '09:45', 1, 'Scheduled', [2, 3, 4], 'Quick sync on blockers.'],
  [
    'Design Review',
    1,
    '14:00',
    '15:00',
    1,
    'Scheduled',
    [2, 3, 4, 5],
    'Review the latest mockups.',
  ],
  ['API Design Meeting', 1, '11:00', '12:00', 2, 'Scheduled', [2, 4, 7], null],
  [
    'Sprint Planning',
    2,
    '10:00',
    '11:00',
    2,
    'Scheduled',
    [2, 4, 6, 7],
    'Pick the next sprint scope.',
  ],
  ['Stakeholder Demo', 3, '15:00', '16:00', 4, 'Scheduled', [1, 2, 3, 5, 6, 7], null],
  ['Release Sync', 4, '16:30', '17:00', 3, 'Scheduled', [1, 2, 7], 'Go/no-go for the release.'],
  ['Frontend Retrospective', -2, '13:00', '14:00', 1, 'Completed', [3, 4, 5], null],
  ['Vendor Call', -1, '12:00', '12:30', 3, 'Cancelled', [1, 2], 'Moved to next month.'],
];
const PRIORITY_CYCLE: readonly Priority[] = ['High', 'Medium', 'Low', 'Critical', 'Medium', 'High'];

/** Fresh demo data, dated relative to `now` so due dates and the chart always look current. */
export function createSeed(now: Date): MockDb {
  const base = now.getTime();

  const users = PEOPLE.map(([name, email, jobTitle, role], index) => ({
    id: index + 1,
    name,
    email,
    password: DEMO_PASSWORD,
    jobTitle,
    role,
    about: `${jobTitle} on the CollabSpace demo team. Enjoys clear plans, small steps and shipping on time.`,
    phone: null,
    yearsOfExperience: 2 + index,
    avatarUrl: null,
    availableStatus: 'available' as const,
    currentProjectId: index < 3 ? index + 1 : null,
    createdAt: iso(base - (200 + index * 40) * DAY),
  }));

  const projects: MockProject[] = PROJECTS.map(
    ([name, description, status, priority, startedDaysAgo, lasts], index) => ({
      id: index + 1,
      name,
      description,
      status,
      priority,
      startDate: iso(base - startedDaysAgo * DAY),
      deadline: iso(base + (lasts - startedDaysAgo) * DAY),
      createdBy: 2,
      createdAt: iso(base - Math.max(startedDaysAgo, 0) * DAY),
      teamIds: [(index % 4) + 1, ((index + 1) % 4) + 1],
      memberIds: [2, 3 + (index % 5)],
    }),
  );

  const tasks: MockTask[] = [];
  let counter = 0;
  for (const project of projects) {
    const total = 3 + (project.id % 4);
    for (let n = 0; n < total; n += 1) {
      const status = STATUS_CYCLE[(counter + project.id) % STATUS_CYCLE.length] ?? 'Pending';
      const createdAt = base - ((counter * 9) % 300) * DAY;
      tasks.push({
        id: counter + 1,
        name: TASK_NAMES[counter % TASK_NAMES.length] ?? 'Untitled task',
        description: null,
        projectId: project.id,
        assigneeId: 3 + (counter % 5),
        priority: PRIORITY_CYCLE[counter % PRIORITY_CYCLE.length] ?? 'Medium',
        status,
        dueDate: day(base + ((counter % 11) - 3) * DAY),
        createdAt: iso(createdAt),
        completedAt: status === 'Completed' ? iso(createdAt + 4 * DAY) : null,
      });
      counter += 1;
    }
  }

  return {
    version: DB_VERSION,
    users,
    projects,
    tasks,
    teams: [
      { id: 1, name: 'UI/UX', description: 'Design and research', memberIds: [3, 5] },
      { id: 2, name: 'Frontend', description: 'Web and mobile UI', memberIds: [4, 7, 3] },
      { id: 3, name: 'Backend', description: 'APIs and data', memberIds: [6, 7] },
      { id: 4, name: 'QA', description: 'Quality and release', memberIds: [5, 4] },
    ],
    notifications: users.flatMap((user) =>
      NOTIFICATIONS.map(([type, title, message, hoursAgo, read], index) => ({
        id: `n-${user.id}-${index + 1}`,
        userId: user.id,
        type,
        title,
        message,
        createdAt: iso(base - hoursAgo * 3_600_000),
        readAt: read ? iso(base - (hoursAgo - 1) * 3_600_000) : null,
      })),
    ),
    meetings: MEETINGS.map(
      ([title, offset, from, to, projectId, status, participantIds, description], index) => ({
        id: index + 1,
        title,
        date: day(base + offset * DAY),
        startTime: `${from}:00`,
        endTime: `${to}:00`,
        projectId,
        link: `https://meet.example.com/${title.toLowerCase().replaceAll(' ', '-')}`,
        description,
        status,
        createdBy: 2,
        participantIds,
      }),
    ),
    files: FILES.map(([name, mimeType, sizeBytes, projectId, uploadedBy, hoursAgo], index) => ({
      id: index + 1,
      name,
      mimeType,
      sizeBytes,
      projectId,
      uploadedBy,
      createdAt: iso(base - hoursAgo * HOUR),
    })),
    nextIds: {
      user: users.length + 1,
      project: projects.length + 1,
      task: tasks.length + 1,
      meeting: MEETINGS.length + 1,
      file: FILES.length + 1,
    },
  };
}
