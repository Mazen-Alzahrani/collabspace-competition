import { useCurrentUser } from './use-current-user';

/** True when the signed-in user has at least one of the given roles (from GET /auth/me). */
export function useHasAnyRole(roles: readonly string[]): boolean {
  const { data } = useCurrentUser();
  return data?.user.roles.some((role) => roles.includes(role)) ?? false;
}
