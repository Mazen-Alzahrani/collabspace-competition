import { z } from 'zod';
import { safeWebUrl } from '../model/web-link';

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{2}:\d{2}$/;

/** Messages are i18n keys in the `meetings` namespace; the UI translates them. */
export const meetingFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, { error: 'validation.titleRequired' })
      .max(255, { error: 'validation.titleMax' }),
    projectId: z.string().regex(/^\d+$/, { error: 'validation.projectRequired' }),
    date: z.string().regex(DAY, { error: 'validation.dateRequired' }),
    startTime: z.string().regex(TIME, { error: 'validation.startRequired' }),
    endTime: z.string().regex(TIME, { error: 'validation.endRequired' }),
    link: z
      .string()
      .trim()
      .min(1, { error: 'validation.linkRequired' })
      .refine((value) => safeWebUrl(value) !== null, { error: 'validation.linkInvalid' }),
    description: z.string().trim().max(2000, { error: 'validation.descriptionMax' }),
  })
  .refine((values) => values.endTime > values.startTime, {
    path: ['endTime'],
    error: 'validation.endBeforeStart',
  });
export type MeetingFormValues = z.infer<typeof meetingFormSchema>;
