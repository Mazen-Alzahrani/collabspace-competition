import { useNavigate, useSearch } from '@tanstack/react-router';
import type { z } from 'zod';

type Filters = Record<string, unknown>;
type Patch<T extends Filters> = { [K in keyof T]?: T[K] };

/**
 * Filters, sorting and page numbers that belong in the URL (shareable, survive reload and back/forward).
 * `schema` should give every key a default (e.g. `.catch(...)`), so a hand-edited URL can never break the page.
 * Values equal to the schema's defaults are removed from the URL, so default views keep a clean address.
 */
export function useUrlFilters<S extends z.ZodType<Filters>>(schema: S) {
  const raw: unknown = useSearch({ strict: false });
  const navigate = useNavigate();
  const values = schema.parse(raw);
  const defaults: Filters = schema.parse({});

  const update = (patch: Patch<z.output<S>>): void => {
    void navigate({
      to: '.',
      replace: true,
      search: (previous: Filters) =>
        Object.fromEntries(
          Object.entries({ ...previous, ...patch }).filter(
            ([key, value]) => value !== undefined && value !== defaults[key],
          ),
        ),
    });
  };

  return [values, update] as const;
}
