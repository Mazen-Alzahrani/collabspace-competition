import { z } from 'zod';
import { AVAILABILITIES } from '../model/constants';

/** Messages are i18n keys in the `profile` namespace; the UI translates them. */
export const profileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: 'validation.nameRequired' })
    .max(255, { error: 'validation.nameMax' }),
  email: z
    .string()
    .trim()
    .min(1, { error: 'validation.emailRequired' })
    .max(255, { error: 'validation.emailMax' })
    .pipe(z.email({ error: 'validation.emailInvalid' })),
  phone: z
    .string()
    .trim()
    .max(30, { error: 'validation.phoneMax' })
    .regex(/^[+\d\s().-]*$/, { error: 'validation.phoneInvalid' }),
  availableStatus: z.enum(AVAILABILITIES),
  jobTitle: z.string().trim().max(255, { error: 'validation.jobTitleMax' }),
  /** Kept as text so an empty box means "not set"; checked as a whole number from 0 to 60. */
  yearsOfExperience: z
    .string()
    .trim()
    .refine((value) => value === '' || (/^\d{1,2}$/.test(value) && Number(value) <= 60), {
      error: 'validation.yearsInvalid',
    }),
  currentProjectId: z.string().regex(/^\d*$/),
  about: z.string().trim().max(2000, { error: 'validation.aboutMax' }),
});
export type ProfileFormValues = z.infer<typeof profileFormSchema>;
