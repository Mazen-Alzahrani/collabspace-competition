import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEY } from '../test-fixtures';
import { authSession } from './session';

describe('authSession', () => {
  beforeEach(() => {
    authSession.resetForTests();
  });

  it('keeps a remembered session in localStorage', () => {
    authSession.save('abc', true);
    expect(localStorage.getItem(STORAGE_KEY)).toContain('abc');
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('keeps a non-remembered session in sessionStorage only', () => {
    authSession.save('abc', false);
    expect(sessionStorage.getItem(STORAGE_KEY)).toContain('abc');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('restores the token from storage after a reload', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: 'restored' }));
    expect(authSession.getToken()).toBe('restored');
    expect(authSession.hasToken()).toBe(true);
  });

  it('ignores and removes a corrupted stored value', () => {
    localStorage.setItem(STORAGE_KEY, '{not json');
    expect(authSession.getToken()).toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('clear() removes the token from memory and both storages', () => {
    authSession.save('abc', true);
    authSession.clear();
    expect(authSession.hasToken()).toBe(false);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
