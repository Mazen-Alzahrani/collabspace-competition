import { useTranslation } from 'react-i18next';
import { ResetDemoButton } from '@/features/auth';
import { PRODUCTION_URL } from '@/shared/config/demo';
import { SHELL_NS } from '../i18n';

/** Demo builds only: a thin strip so nobody mistakes the sample data for a real workspace. */
export function DemoBanner() {
  const { t } = useTranslation(SHELL_NS);
  return (
    <div
      role="note"
      className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-primary px-4 py-2 text-center text-sm text-primary-foreground"
    >
      <span>{t('demo.banner')}</span>
      <a
        href={PRODUCTION_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 hover:no-underline"
      >
        {t('demo.production')}
      </a>
      <ResetDemoButton />
    </div>
  );
}
