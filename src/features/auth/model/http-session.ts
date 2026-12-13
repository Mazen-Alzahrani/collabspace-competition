import type { QueryClient } from '@tanstack/react-query';
import { configureHttp } from '@/shared/api/http';
import { authSession } from './session';

/**
 * Lets the HTTP client send the token, and ends the session on any 401:
 * clear the token and all cached server data, then let the app decide where to go.
 */
export function connectSessionToHttp(queryClient: QueryClient, onExpired: () => void): void {
  configureHttp({
    getToken: () => authSession.getToken(),
    onUnauthorized: () => {
      if (!authSession.hasToken()) return;
      authSession.clear();
      queryClient.clear();
      onExpired();
    },
  });
}
