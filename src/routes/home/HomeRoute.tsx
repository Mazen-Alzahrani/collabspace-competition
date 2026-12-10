import { useTranslation } from 'react-i18next';
import { SessionGreeting } from '@/features/auth';

export function HomeRoute() {
  const { t } = useTranslation();
  return (
    <section className="flex flex-col items-center gap-4 py-16 text-center">
      <title>{t('home.title')}</title>
      <SessionGreeting />
      <p className="text-muted">{t('home.subtitle')}</p>
    </section>
  );
}
