import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui';
import { currentUserQueryOptions } from '../api/auth.queries';
import { AUTH_NS } from '../i18n';

/** Greets the signed-in user by name (temporary home content until the dashboard lands). */
export function SessionGreeting() {
  const { t } = useTranslation(AUTH_NS);
  const { data, isPending, isError, refetch } = useQuery(currentUserQueryOptions());

  if (isPending) {
    return <p className="text-muted">{t('loading', { ns: 'common' })}</p>;
  }
  if (isError) {
    return (
      <div role="alert" className="flex items-center gap-3">
        <p className="text-danger">{t('session.loadError')}</p>
        <Button variant="outline" size="sm" onClick={() => void refetch()}>
          {t('actions.retry', { ns: 'common' })}
        </Button>
      </div>
    );
  }
  return (
    <h1 className="text-3xl font-semibold">{t('session.greeting', { name: data.user.name })}</h1>
  );
}
