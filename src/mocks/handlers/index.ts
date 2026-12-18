import { authHandlers } from './auth';
import { dashboardHandlers } from './dashboard';
import { fileHandlers } from './files';
import { meetingHandlers } from './meetings';
import { notificationHandlers } from './notifications';
import { profileHandlers } from './profile';
import { projectHandlers } from './projects';
import { taskHandlers } from './tasks';

export const handlers = [
  ...authHandlers,
  ...dashboardHandlers,
  ...fileHandlers,
  ...meetingHandlers,
  ...notificationHandlers,
  ...profileHandlers,
  ...projectHandlers,
  ...taskHandlers,
];
