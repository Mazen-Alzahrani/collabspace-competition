import { queryOptions } from '@tanstack/react-query';
import { filesApi } from './files.api';

export const fileKeys = {
  all: ['files'] as const,
  project: (projectId: number) => [...fileKeys.all, 'project', projectId] as const,
};

export const projectFilesQueryOptions = (projectId: number) =>
  queryOptions({
    queryKey: fileKeys.project(projectId),
    queryFn: ({ signal }) => filesApi.listForProject(projectId, signal),
    staleTime: 30_000,
  });
