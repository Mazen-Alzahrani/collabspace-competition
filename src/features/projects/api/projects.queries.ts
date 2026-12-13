import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { projectsApi } from './projects.api';

export const projectKeys = {
  all: ['projects'] as const,
  list: (page: number) => [...projectKeys.all, 'list', page] as const,
  detail: (id: number) => [...projectKeys.all, 'detail', id] as const,
  teams: (id: number) => [...projectKeys.all, 'teams', id] as const,
};

export const projectListQueryOptions = (page = 1) =>
  queryOptions({
    queryKey: projectKeys.list(page),
    queryFn: ({ signal }) => projectsApi.list(page, signal),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

export const projectDetailQueryOptions = (id: number) =>
  queryOptions({
    queryKey: projectKeys.detail(id),
    queryFn: ({ signal }) => projectsApi.get(id, signal),
    staleTime: 30_000,
  });

export const projectTeamsQueryOptions = (id: number) =>
  queryOptions({
    queryKey: projectKeys.teams(id),
    queryFn: ({ signal }) => projectsApi.teams(id, signal),
    staleTime: 30_000,
  });
