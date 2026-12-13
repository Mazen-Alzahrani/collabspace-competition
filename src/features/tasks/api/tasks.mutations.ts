import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toAppError } from '@/shared/lib/app-error';
import { tasksApi, type CreateTaskInput, type TaskBoardData } from './tasks.api';
import { taskKeys } from './tasks.queries';

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateTaskInput) => {
      try {
        return await tasksApi.create(input);
      } catch (error) {
        throw toAppError(error);
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: taskKeys.all }),
  });
}

interface MoveTaskInput {
  id: number;
  status: string;
}

/** Moves a card right away and puts it back if the server refuses. */
export function useMoveTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: MoveTaskInput) => {
      try {
        return await tasksApi.updateStatus(id, status);
      } catch (error) {
        throw toAppError(error);
      }
    },
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.board() });
      const previous = queryClient.getQueryData<TaskBoardData>(taskKeys.board());
      if (previous) {
        queryClient.setQueryData<TaskBoardData>(taskKeys.board(), {
          ...previous,
          tasks: previous.tasks.map((task) => (task.id === id ? { ...task, status } : task)),
        });
      }
      return { previous };
    },
    onError: (_error, _input, context) => {
      if (context?.previous) queryClient.setQueryData(taskKeys.board(), context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: taskKeys.all }),
  });
}
