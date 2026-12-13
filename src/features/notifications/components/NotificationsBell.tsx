import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { BellIcon } from '@/shared/ui';
import { useUnreadCount } from '../api/notifications.queries';
import { NOTIFICATIONS_NS } from '../i18n';

const badge = (count: number) => (count > 99 ? '99+' : String(count));

/** The bell in the top bar: a link to the notifications page with the unread count on it. */
export function NotificationsBell() {
  const { t } = useTranslation(NOTIFICATIONS_NS);
  const unread = useUnreadCount();

  return (
    <Link
      to="/notifications"
      aria-label={unread > 0 ? t('bell.unread', { count: unread }) : t('bell.label')}
      className="relative inline-flex size-11 items-center justify-center rounded-full text-foreground hover:bg-field focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <BellIcon />
      {unread > 0 && (
        <span
          aria-hidden="true"
          className="absolute end-0.5 top-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-danger px-1 text-xs leading-5 font-semibold text-primary-foreground"
        >
          {badge(unread)}
        </span>
      )}
    </Link>
  );
}

/** The same link as a row of the phone account menu. */
export function NotificationsMenuLink({ onNavigate }: { onNavigate: () => void }) {
  const { t } = useTranslation(NOTIFICATIONS_NS);
  const unread = useUnreadCount();

  return (
    <Link
      to="/notifications"
      onClick={onNavigate}
      className="flex h-11 items-center gap-3 rounded-full px-3 text-sm hover:bg-field focus-visible:outline-2 focus-visible:outline-primary"
    >
      <BellIcon />
      {t('bell.label')}
      {unread > 0 && (
        <span className="ms-auto inline-flex min-w-5 items-center justify-center rounded-full bg-danger px-1 text-xs leading-5 font-semibold text-primary-foreground">
          <span className="sr-only">{t('unread')}: </span>
          {badge(unread)}
        </span>
      )}
    </Link>
  );
}
