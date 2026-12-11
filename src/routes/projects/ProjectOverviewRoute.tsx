import { ProjectOverviewView } from '@/features/projects';
import { useProjectId } from './use-project-id';

export function ProjectOverviewRoute() {
  const projectId = useProjectId();
  return projectId === null ? null : <ProjectOverviewView projectId={projectId} />;
}
