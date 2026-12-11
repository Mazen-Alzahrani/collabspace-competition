import { useParams } from '@tanstack/react-router';

/** The `$projectId` path segment as a positive integer, or null when it is not one. */
export function useProjectId(): number | null {
  const { projectId } = useParams({ strict: false });
  const id = Number(projectId);
  return Number.isInteger(id) && id > 0 ? id : null;
}
