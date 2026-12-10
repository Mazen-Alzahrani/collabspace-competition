import { z } from 'zod';
import { logger } from '@/shared/lib/logger';

/**
 * The only module allowed to touch the auth token in browser storage (docs/adr/0001-token-storage.md).
 * "Remember me" -> localStorage, otherwise sessionStorage. Read once into memory at startup.
 */
const STORAGE_KEY = 'collabspace.session';
const storedSessionSchema = z.object({ token: z.string().min(1) });

type StorageKind = 'local' | 'session';

function storageFor(kind: StorageKind): Storage | null {
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch (error) {
    // Storage can throw when blocked (privacy settings, sandboxed iframes).
    logger.warn('Browser storage unavailable', { kind, error: String(error) });
    return null;
  }
}

function readFrom(kind: StorageKind): string | null {
  const raw = storageFor(kind)?.getItem(STORAGE_KEY);
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = null;
  }
  const result = storedSessionSchema.safeParse(parsed);
  if (!result.success) {
    storageFor(kind)?.removeItem(STORAGE_KEY);
    return null;
  }
  return result.data.token;
}

let token: string | null = null;
let loaded = false;

function ensureLoaded(): void {
  if (loaded) return;
  token = readFrom('local') ?? readFrom('session');
  loaded = true;
}

export const authSession = {
  getToken(): string | null {
    ensureLoaded();
    return token;
  },

  hasToken(): boolean {
    return authSession.getToken() !== null;
  },

  save(nextToken: string, remember: boolean): void {
    authSession.clear();
    token = nextToken;
    loaded = true;
    storageFor(remember ? 'local' : 'session')?.setItem(
      STORAGE_KEY,
      JSON.stringify({ token: nextToken }),
    );
  },

  clear(): void {
    token = null;
    loaded = true;
    storageFor('local')?.removeItem(STORAGE_KEY);
    storageFor('session')?.removeItem(STORAGE_KEY);
  },

  /** Test helper: forget the in-memory copy so the next read goes back to storage. */
  resetForTests(): void {
    token = null;
    loaded = false;
  },
};
