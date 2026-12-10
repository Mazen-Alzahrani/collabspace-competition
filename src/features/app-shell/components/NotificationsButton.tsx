import { useTranslation } from 'react-i18next';
import { BellIcon } from '@/shared/ui';
import { SHELL_NS } from '../i18n';

/** Inert until notifications (GET /notifications) are built. */
export function NotificationsButton() {
  const { t } = useTranslation(SHELL_NS);

  return (
    <button
      type="button"
      disabled
      aria-label={t('notifications.label')}
      className="inline-flex size-11 items-center justify-center rounded-full text-foreground disabled:cursor-not-allowed disabled:opacity-60"
    >
      <BellIcon />
    </button>
  );
}
