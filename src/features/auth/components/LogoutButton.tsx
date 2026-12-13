import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui';
import { useLogout } from '../api/auth.mutations';
import { AUTH_NS } from '../i18n';

export function LogoutButton({ className }: { className?: string }) {
  const { t } = useTranslation(AUTH_NS);
  const navigate = useNavigate();
  const logout = useLogout();

  return (
    <Button
      variant="outline"
      size="sm"
      {...(className && { className })}
      loading={logout.isPending}
      onClick={() => logout.mutate(undefined, { onSettled: () => void navigate({ to: '/login' }) })}
    >
      {t('session.logout')}
    </Button>
  );
}
