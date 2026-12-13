import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui';
import { DASHBOARD_NS } from '../i18n';
import { DashboardCard } from './DashboardCard';

/** Inert placeholder until the AI assistant (POST /ai/ask) is built. */
export function AskAiCard() {
  const { t } = useTranslation(DASHBOARD_NS);
  return (
    <DashboardCard title={t('askAi.title')}>
      <p className="text-sm text-muted">{t('askAi.soon')}</p>
      <div className="mt-auto flex flex-col gap-3">
        <textarea
          disabled
          rows={3}
          aria-label={t('askAi.placeholder')}
          placeholder={t('askAi.placeholder')}
          className="w-full resize-none rounded-2xl bg-field p-4 text-sm disabled:cursor-not-allowed"
        />
        <Button disabled size="sm" className="self-end">
          {t('askAi.send')}
        </Button>
      </div>
    </DashboardCard>
  );
}
