import { useMutation, useQueryClient } from '@tanstack/react-query';
import { currentUserQueryOptions } from '@/features/auth';
import { toAppError } from '@/shared/lib/app-error';
import { profileApi, type UpdateProfileInput } from './profile.api';

/** The profile lives in GET /auth/me, so both mutations refresh that one cached query. */
function useRefreshCurrentUser() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: currentUserQueryOptions().queryKey });
}

export function useUpdateProfile() {
  const refresh = useRefreshCurrentUser();
  return useMutation({
    mutationFn: async (input: UpdateProfileInput) => {
      try {
        return await profileApi.update(input);
      } catch (error) {
        throw toAppError(error);
      }
    },
    onSuccess: refresh,
  });
}

export function useRemoveAvatar() {
  const refresh = useRefreshCurrentUser();
  return useMutation({
    mutationFn: async () => {
      try {
        return await profileApi.removeAvatar();
      } catch (error) {
        throw toAppError(error);
      }
    },
    onSuccess: refresh,
  });
}
