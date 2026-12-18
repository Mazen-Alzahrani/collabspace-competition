import { ProjectFilesView } from '@/features/files';
import { useProjectId } from './use-project-id';

export function ProjectFilesRoute() {
  const projectId = useProjectId();
  return projectId === null ? null : <ProjectFilesView projectId={projectId} />;
}
