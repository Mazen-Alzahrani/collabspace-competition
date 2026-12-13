import { connectSessionToHttp } from '@/features/auth';
import { queryClient } from '@/shared/lib/query-client';
import { router } from './router/router';

/** On an expired session (any 401), send the user to sign in and come back afterwards. */
export function setupSession(): void {
  connectSessionToHttp(queryClient, () => {
    void router.navigate({ to: '/login', search: { redirect: router.state.location.href } });
  });
}
