import { FileUploadView } from '@/features/files';
import { useProjectId } from './use-project-id';

export function ProjectFileNewRoute() {
  const projectId = useProjectId();
  return projectId === null ? null : <FileUploadView projectId={projectId} />;
}
