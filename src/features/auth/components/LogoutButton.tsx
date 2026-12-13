import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Button, LogoutIcon } from '@/shared/ui';
import { useLogout } from '../api/auth.mutations';
import { AUTH_NS } from '../i18n';

export function LogoutButton() {
  const { t } = useTranslation(AUTH_NS);
  const navigate = useNavigate();
  const logout = useLogout();

  return (
    <Button
      variant="outline"
      size="sm"
      // Icon only on phones, where the top bar has no room for the word; the name stays for screen readers.
      className="max-sm:size-11 max-sm:px-0"
      loading={logout.isPending}
      onClick={() => logout.mutate(undefined, { onSettled: () => void navigate({ to: '/login' }) })}
    >
      <LogoutIcon className="sm:hidden rtl:-scale-x-100" />
      <span className="max-sm:sr-only">{t('session.logout')}</span>
    </Button>
  );
}
