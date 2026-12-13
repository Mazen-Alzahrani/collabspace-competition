import { isRedirect, type ParsedLocation } from '@tanstack/react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { requireAuth, requireGuest } from './guards';
import { authSession } from './session';

const location = { href: '/projects?page=2' } as ParsedLocation;

function thrownBy(fn: () => void): unknown {
  try {
    fn();
  } catch (error) {
    return error;
  }
  return undefined;
}

describe('route guards', () => {
  beforeEach(() => {
    authSession.resetForTests();
  });

  it('sends signed-out users to /login and remembers where they were going', () => {
    const result = thrownBy(() => requireAuth({ location }));
    expect(isRedirect(result)).toBe(true);
    expect(result).toMatchObject({
      options: { to: '/login', search: { redirect: '/projects?page=2' } },
    });
  });

  it('lets signed-in users into the app', () => {
    authSession.save('abc', false);
    expect(thrownBy(() => requireAuth({ location }))).toBeUndefined();
  });

  it('sends signed-in users away from guest pages', () => {
    authSession.save('abc', false);
    const result = thrownBy(requireGuest);
    expect(isRedirect(result)).toBe(true);
    expect(result).toMatchObject({ options: { to: '/' } });
  });

  it('lets signed-out users open guest pages', () => {
    expect(thrownBy(requireGuest)).toBeUndefined();
  });
});
