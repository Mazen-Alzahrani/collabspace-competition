import { Outlet } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/features/app-shell';
import { AUTH_NS } from '@/features/auth';

export function AuthLayout() {
  const { t } = useTranslation(AUTH_NS);
  return (
    <div className="grid min-h-screen grid-cols-[minmax(0,1fr)] lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-primary p-12 text-primary-foreground lg:sticky lg:top-0 lg:flex lg:h-screen lg:self-start">
        <p className="text-xl font-semibold">{t('appName', { ns: 'common' })}</p>
        <p className="max-w-sm text-3xl leading-snug font-semibold">{t('brand.tagline')}</p>
      </aside>
      <main id="main" className="relative flex items-center justify-center px-6 py-12">
        <div className="absolute end-4 top-4">
          <LanguageSwitcher />
        </div>
        <div className="w-full max-w-md min-w-0 rounded-card border border-border bg-surface p-8 shadow-sm sm:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
