import { useQuery } from '@tanstack/react-query';
import { currentUserQueryOptions } from '../api/auth.queries';

/** The signed-in user (GET /auth/me), shared across the app via the query cache. */
export function useCurrentUser() {
  return useQuery(currentUserQueryOptions());
}
