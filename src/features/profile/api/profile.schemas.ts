import { z } from 'zod';

/** After a save only the fresh /auth/me matters, so the UserResource in the answer is just acknowledged. */
export const profileAckSchema = z.object({ id: z.number() });
