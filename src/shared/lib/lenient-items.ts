import { z } from 'zod';
import { logger } from '@/shared/lib/logger';

/**
 * Parses each array item on its own: an item that does not match is logged and skipped
 * instead of failing the whole response. Use it only for shapes taken from the OpenAPI
 * spec that have not been confirmed against real server data yet.
 */
export function lenientItems<S extends z.ZodType>(item: S) {
  return z.array(z.unknown()).transform((raw) => {
    const parsed: z.output<S>[] = [];
    for (const value of raw) {
      const result = item.safeParse(value);
      if (result.success) {
        parsed.push(result.data);
      } else {
        logger.warn('Skipped an unexpected item in the API response', {
          issues: result.error.issues,
        });
      }
    }
    return parsed;
  });
}
