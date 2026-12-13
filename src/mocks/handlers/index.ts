import { authHandlers } from './auth';
import { dashboardHandlers } from './dashboard';
import { projectHandlers } from './projects';
import { taskHandlers } from './tasks';

export const handlers = [
  ...authHandlers,
  ...dashboardHandlers,
  ...projectHandlers,
  ...taskHandlers,
];
