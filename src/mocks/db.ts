import { z } from 'zod';
import { DEMO_DB_STORAGE_KEY } from '@/shared/config/demo';
import { logger } from '@/shared/lib/logger';
import { createSeed, DB_VERSION } from './seed';
import type { MockDb } from './types';

const storedShape = z.object({ version: z.literal(DB_VERSION) }).loose();

let cache: MockDb | null = null;

function read(): MockDb | null {
  try {
    const raw = window.localStorage.getItem(DEMO_DB_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    // Our own data written by saveDb(); the version check rejects stale layouts.
    return storedShape.safeParse(parsed).success ? (parsed as MockDb) : null;
  } catch (error) {
    logger.warn('Could not read the demo database', { error: String(error) });
    return null;
  }
}

/** The demo "server" state: loaded once, kept in memory, persisted so a refresh keeps changes. */
export function getDb(): MockDb {
  cache ??= read() ?? createSeed(new Date());
  return cache;
}

export function saveDb(): void {
  try {
    window.localStorage.setItem(DEMO_DB_STORAGE_KEY, JSON.stringify(getDb()));
  } catch (error) {
    logger.warn('Could not persist the demo database', { error: String(error) });
  }
}

/** Forget every change and start again from fresh seed data. */
export function resetDb(): void {
  cache = null;
  try {
    window.localStorage.removeItem(DEMO_DB_STORAGE_KEY);
  } catch (error) {
    logger.warn('Could not clear the demo database', { error: String(error) });
  }
}
