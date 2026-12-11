import { useTranslation } from 'react-i18next';
import { ResetDemoButton } from '@/features/auth';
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
      <ResetDemoButton />
    </div>
  );
}
