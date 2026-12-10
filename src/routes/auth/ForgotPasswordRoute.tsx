import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { AUTH_NS, ForgotPasswordFlow } from '@/features/auth';

export function ForgotPasswordRoute() {
  const { t } = useTranslation(AUTH_NS);
  const navigate = useNavigate();

  return (
    <>
      <title>{t('forgot.pageTitle')}</title>
      <ForgotPasswordFlow
        onComplete={() => void navigate({ to: '/login', search: { reset: true } })}
      />
    </>
  );
}
