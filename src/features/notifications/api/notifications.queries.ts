import { queryOptions, useQuery } from '@tanstack/react-query';
import { notificationsApi } from './notifications.api';

export const notificationKeys = {
  all: ['notifications'] as const,
  list: () => [...notificationKeys.all, 'list'] as const,
  unread: () => [...notificationKeys.all, 'unread-count'] as const,
};

export const notificationListQueryOptions = () =>
  queryOptions({
    queryKey: notificationKeys.list(),
    queryFn: ({ signal }) => notificationsApi.list(signal),
    staleTime: 30_000,
  });

/** No realtime channel is confirmed, so the badge polls (only while the tab is visible). */
export const unreadCountQueryOptions = () =>
  queryOptions({
    queryKey: notificationKeys.unread(),
    queryFn: ({ signal }) => notificationsApi.unreadCount(signal),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });

/** 0 until the first answer, and when the request fails: a missing badge is better than a wrong one. */
export function useUnreadCount(): number {
  const { data } = useQuery(unreadCountQueryOptions());
  return data ?? 0;
}
