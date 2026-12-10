import { redirect, type ParsedLocation } from '@tanstack/react-router';
import { authSession } from './session';

/** Router `beforeLoad` guards. UX only: the API is the real authority on access. */
export function requireAuth({ location }: { location: ParsedLocation }): void {
  if (!authSession.hasToken()) {
    throw redirect({ to: '/login', search: { redirect: location.href } });
  }
}

export function requireGuest(): void {
  if (authSession.hasToken()) throw redirect({ to: '/' });
}
