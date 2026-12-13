import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toAppError } from '@/shared/lib/app-error';
import { meetingsApi, type CreateMeetingInput } from './meetings.api';
import { meetingKeys } from './meetings.queries';

export function useCreateMeeting() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateMeetingInput) => {
      try {
        return await meetingsApi.create(input);
      } catch (error) {
        throw toAppError(error);
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: meetingKeys.all }),
  });
}
