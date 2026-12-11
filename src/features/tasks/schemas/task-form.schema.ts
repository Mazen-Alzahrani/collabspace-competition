import { z } from 'zod';
import { TASK_PRIORITIES, TASK_STATUSES } from '../model/constants';

/** Messages are i18n keys in the `tasks` namespace; the UI translates them. */
export const taskFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: 'validation.nameRequired' })
    .max(255, { error: 'validation.nameMax' }),
  projectId: z.string().regex(/^\d+$/, { error: 'validation.projectRequired' }),
  description: z.string().trim().max(2000, { error: 'validation.descriptionMax' }),
  priority: z.enum(TASK_PRIORITIES),
  status: z.enum(TASK_STATUSES),
  dueDate: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, { error: 'validation.dueInvalid' }),
});
export type TaskFormValues = z.infer<typeof taskFormSchema>;
