import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toAppError } from '@/shared/lib/app-error';
import { projectsApi, type CreateProjectInput } from './projects.api';
import { projectKeys } from './projects.queries';

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateProjectInput) => {
      try {
        return await projectsApi.create(input);
      } catch (error) {
        throw toAppError(error);
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectKeys.all }),
  });
}
