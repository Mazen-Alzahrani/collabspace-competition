/** Roles allowed to create projects (assumed from the API docs; the server still decides via 403). */
export const PROJECT_CREATOR_ROLES = ['Administrator', 'Project Manager'] as const;

export const PROJECT_STATUSES = [
  'Pending',
  'In Progress',
  'On Hold',
  'Completed',
  'Cancelled',
] as const;
export const PROJECT_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
export type ProjectPriority = (typeof PROJECT_PRIORITIES)[number];
