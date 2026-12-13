import { useTranslation } from 'react-i18next';
import { DEMO_DB_STORAGE_KEY } from '@/shared/config/demo';
import { logger } from '@/shared/lib/logger';
import { authSession } from '../model/session';
import { AUTH_NS } from '../i18n';

/** Demo builds only: forget every change made in the demo, sign out and start again. */
export function ResetDemoButton() {
  const { t } = useTranslation(AUTH_NS);

  const reset = () => {
    try {
      window.localStorage.removeItem(DEMO_DB_STORAGE_KEY);
    } catch (error) {
      logger.warn('Could not clear the demo data', { error: String(error) });
    }
    authSession.clear();
    // A full reload also empties the in-memory demo database and the query cache.
    window.location.assign('/login');
  };

  return (
    <button
      type="button"
      onClick={reset}
      className="underline underline-offset-2 hover:no-underline"
    >
      {t('demo.reset')}
    </button>
  );
}
