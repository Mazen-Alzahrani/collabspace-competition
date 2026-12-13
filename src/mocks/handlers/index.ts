import { authHandlers } from './auth';
import { dashboardHandlers } from './dashboard';
import { meetingHandlers } from './meetings';
import { profileHandlers } from './profile';
import { projectHandlers } from './projects';
import { taskHandlers } from './tasks';

export const handlers = [
  ...authHandlers,
  ...dashboardHandlers,
  ...meetingHandlers,
  ...profileHandlers,
  ...projectHandlers,
  ...taskHandlers,
];
