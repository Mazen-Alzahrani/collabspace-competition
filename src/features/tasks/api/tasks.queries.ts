import { queryOptions } from '@tanstack/react-query';
import { tasksApi } from './tasks.api';

export const taskKeys = {
  all: ['tasks'] as const,
  board: () => [...taskKeys.all, 'board'] as const,
};

export const taskBoardQueryOptions = () =>
  queryOptions({
    queryKey: taskKeys.board(),
    queryFn: ({ signal }) => tasksApi.listAll(signal),
    staleTime: 30_000,
  });
