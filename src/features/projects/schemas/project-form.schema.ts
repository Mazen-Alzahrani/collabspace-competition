import { z } from 'zod';
import { PROJECT_PRIORITIES, PROJECT_STATUSES } from '../model/constants';

/** Messages are i18n keys in the `projects` namespace; the UI translates them. */
const day = (required: string) =>
  z
    .string()
    .min(1, { error: required })
    .regex(/^\d{4}-\d{2}-\d{2}$/, { error: required });

export const projectFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, { error: 'validation.nameRequired' })
      .max(255, { error: 'validation.nameMax' }),
    description: z.string().trim().max(2000, { error: 'validation.descriptionMax' }),
    startDate: day('validation.startRequired'),
    deadline: day('validation.deadlineRequired'),
    priority: z.enum(PROJECT_PRIORITIES),
    status: z.enum(PROJECT_STATUSES),
  })
  .refine(
    (values) => !values.startDate || !values.deadline || values.deadline >= values.startDate,
    {
      path: ['deadline'],
      error: 'validation.deadlineBeforeStart',
    },
  );
export type ProjectFormValues = z.infer<typeof projectFormSchema>;
