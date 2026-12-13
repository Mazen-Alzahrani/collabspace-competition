import { TasksView } from '@/features/tasks';
import { useProjectId } from './use-project-id';

export function ProjectTasksRoute() {
  const projectId = useProjectId();
  return projectId === null ? null : <TasksView projectId={projectId} />;
}
