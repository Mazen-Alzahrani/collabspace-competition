import { Outlet } from '@tanstack/react-router';
import { ProjectShell } from '@/features/projects';
import { NotFoundRoute } from '@/routes/NotFoundRoute';
import { useProjectId } from './use-project-id';

export function ProjectLayoutRoute() {
  const projectId = useProjectId();
  if (projectId === null) return <NotFoundRoute />;
  return (
    <ProjectShell projectId={projectId}>
      <Outlet />
    </ProjectShell>
  );
}
