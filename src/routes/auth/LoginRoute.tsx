import { useRouter, useSearch } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { AUTH_NS, LoginForm } from '@/features/auth';

export function LoginRoute() {
  const { t } = useTranslation(AUTH_NS);
  const router = useRouter();
  const { redirect, reset } = useSearch({ from: '/_guest/login' });

  return (
    <>
      <title>{t('login.pageTitle')}</title>
      <LoginForm
        showResetNotice={reset === true}
        onSuccess={() => router.history.push(redirect ?? '/')}
      />
    </>
  );
}
