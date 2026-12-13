import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { AUTH_NS, RegisterForm } from '@/features/auth';

export function RegisterRoute() {
  const { t } = useTranslation(AUTH_NS);
  const navigate = useNavigate();

  return (
    <>
      <title>{t('register.pageTitle')}</title>
      <RegisterForm onSuccess={() => void navigate({ to: '/' })} />
    </>
  );
}
