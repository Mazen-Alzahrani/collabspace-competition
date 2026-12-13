import { z } from 'zod';

/** `/tasks?q=chat&project=2&mine=true`. Bad values fall back to "no filter". */
export const boardSearchSchema = z.object({
  q: z.union([z.string(), z.number()]).transform(String).catch(''),
  project: z.coerce.number().int().positive().optional().catch(undefined),
  mine: z.boolean().catch(false),
});
