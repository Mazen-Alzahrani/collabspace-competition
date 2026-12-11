import { z } from 'zod';
import { PROJECT_STATUSES } from '../model/constants';
import { SORT_KEYS } from '../model/list-view';

/** `/projects?page=2&q=alpha&status=Completed&sort=name`. Bad values fall back to the defaults. */
export const projectsListSearchSchema = z.object({
  page: z.coerce.number().int().positive().catch(1),
  q: z.union([z.string(), z.number()]).transform(String).catch(''),
  status: z.enum(PROJECT_STATUSES).or(z.literal('')).catch(''),
  sort: z.enum(SORT_KEYS).catch('newest'),
});
