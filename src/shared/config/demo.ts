/**
 * Demo mode (VITE_MOCK): the API is replaced by an in-browser mock, see src/mocks.
 * Kept in shared so both the mock layer and the UI (login panel, banner) can read it.
 * These credentials only exist inside the demo; they are public by design.
 */
/** The real, production site (connected to the live API) that this demo points visitors back to. */
export const PRODUCTION_URL = 'https://collabspace-competition.vercel.app';

export const DEMO_PASSWORD = 'Demo@12345';
export const DEMO_OTP = '123456';

/** localStorage key of the demo database; "Reset demo data" clears it (and signs out). */
export const DEMO_DB_STORAGE_KEY = 'collabspace.demo-db';

interface DemoAccount {
  id: 'admin' | 'manager' | 'member';
  email: string;
  role: 'Administrator' | 'Project Manager' | 'Team Member';
}

export const DEMO_ACCOUNTS: readonly DemoAccount[] = [
  { id: 'admin', email: 'admin@demo.com', role: 'Administrator' },
  { id: 'manager', email: 'pm@demo.com', role: 'Project Manager' },
  { id: 'member', email: 'member@demo.com', role: 'Team Member' },
];
