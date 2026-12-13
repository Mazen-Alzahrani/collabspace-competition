import { useSearch } from '@tanstack/react-router';
import { isTaskStatus, TaskFormView } from '@/features/tasks';

export function NewTaskRoute() {
  const { status } = useSearch({ strict: false });
  return <TaskFormView {...(status && isTaskStatus(status) && { initialStatus: status })} />;
}
