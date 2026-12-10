import { useTranslation } from 'react-i18next';
import { LogoutButton, SessionGreeting } from '@/features/auth';

export function HomeRoute() {
  const { t } = useTranslation();
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-24 text-center">
      <SessionGreeting />
      <p className="text-muted">{t('home.subtitle')}</p>
      <LogoutButton />
    </section>
  );
}
