import { DEMO_PASSWORD } from '@/shared/config/demo';
import type {
  MockDb,
  MockProject,
  MockTask,
  Priority,
  ProjectStatus,
  Role,
  TaskStatus,
} from './types';

export const DB_VERSION = 1;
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
    meetings: [
      {
        id: 1,
        title: 'Design Review',
        date: day(base + DAY),
        startTime: '14:00:00',
        endTime: '15:00:00',
        participantIds: [2, 3, 4, 5],
      },
      {
        id: 2,
        title: 'Sprint Planning',
        date: day(base + 2 * DAY),
        startTime: '10:00:00',
        endTime: '11:00:00',
        participantIds: [2, 4, 6, 7],
      },
      {
        id: 3,
        title: 'Release Sync',
        date: day(base + 4 * DAY),
        startTime: '16:30:00',
        endTime: '17:00:00',
        participantIds: [1, 2, 7],
      },
    ],
    files: [
      {
        id: 1,
        name: 'UX_Research_Summary.pdf',
        mimeType: 'application/pdf',
        sizeLabel: '1.2 MB',
        uploadedBy: 3,
        createdAt: iso(base - DAY),
      },
      {
        id: 2,
        name: 'Release_Checklist.xlsx',
        mimeType: 'application/vnd.ms-excel',
        sizeLabel: '86 KB',
        uploadedBy: 5,
        createdAt: iso(base - 2 * DAY),
      },
      {
        id: 3,
        name: 'Brand_Guidelines.pdf',
        mimeType: 'application/pdf',
        sizeLabel: '4.8 MB',
        uploadedBy: 2,
        createdAt: iso(base - 5 * DAY),
      },
    ],
    nextIds: { user: users.length + 1, project: projects.length + 1, task: tasks.length + 1 },
  };
}
