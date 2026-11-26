import { z } from 'zod';

const schema = z.object({
  // Either same-origin path (proxied) or absolute URL.
  VITE_API_URL: z
    .string()
    .regex(/^(\/|https?:\/\/)/, 'VITE_API_URL must start with "/" or "http(s)://"'),
});

export const env = schema.parse(import.meta.env);
