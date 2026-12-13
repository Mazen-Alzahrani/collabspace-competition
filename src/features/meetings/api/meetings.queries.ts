import { queryOptions } from '@tanstack/react-query';
import { meetingsApi } from './meetings.api';

export const meetingKeys = {
  all: ['meetings'] as const,
  list: () => [...meetingKeys.all, 'list'] as const,
  detail: (id: number) => [...meetingKeys.all, 'detail', id] as const,
};

export const meetingListQueryOptions = () =>
  queryOptions({
    queryKey: meetingKeys.list(),
    queryFn: ({ signal }) => meetingsApi.listAll(signal),
    staleTime: 30_000,
  });

export const meetingQueryOptions = (id: number) =>
  queryOptions({
    queryKey: meetingKeys.detail(id),
    queryFn: ({ signal }) => meetingsApi.get(id, signal),
    staleTime: 30_000,
  });
