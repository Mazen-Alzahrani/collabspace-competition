import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toAppError, type AppError } from '@/shared/lib/app-error';
import { notificationsApi } from './notifications.api';
import { notificationKeys } from './notifications.queries';

/** One hook per action; each refreshes the list and the badge together. */
function useNotificationAction<TVariables, TResult>(
  action: (input: TVariables) => Promise<TResult>,
) {
  const queryClient = useQueryClient();
  return useMutation<TResult, AppError, TVariables>({
    mutationFn: async (input: TVariables) => {
      try {
        return await action(input);
      } catch (error) {
        throw toAppError(error);
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}

export const useMarkRead = () =>
  useNotificationAction((id: string) => notificationsApi.markRead(id));
export const useMarkAllRead = () => useNotificationAction(() => notificationsApi.markAllRead());
export const useDeleteNotification = () =>
  useNotificationAction((id: string) => notificationsApi.remove(id));
