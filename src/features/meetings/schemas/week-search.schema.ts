import { z } from 'zod';

/** `/meetings?week=2026-12-13` (any day of the week). A bad value falls back to the current week. */
export const weekSearchSchema = z.object({
  week: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .catch(undefined),
});
