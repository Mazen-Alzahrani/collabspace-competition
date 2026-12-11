import { ProjectTeamsView } from '@/features/projects';
import { useProjectId } from './use-project-id';

export function ProjectTeamsRoute() {
  const projectId = useProjectId();
  return projectId === null ? null : <ProjectTeamsView projectId={projectId} />;
}
