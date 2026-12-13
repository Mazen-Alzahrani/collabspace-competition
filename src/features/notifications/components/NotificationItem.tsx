import { useTranslation } from 'react-i18next';
import { formatAgo } from '@/shared/lib/dates';
import { Button } from '@/shared/ui';
import type { AppNotification } from '../api/notifications.schemas';
import { NOTIFICATIONS_NS } from '../i18n';

interface NotificationItemProps {
  notification: AppNotification;
  now: Date;
  busy: boolean;
  onMarkRead: (id: string) => void;
  onRemove: (id: string) => void;
}

export function NotificationItem({
  notification,
  now,
  busy,
  onMarkRead,
  onRemove,
}: NotificationItemProps) {
  const { t, i18n } = useTranslation(NOTIFICATIONS_NS);
  const { id, title, message, isRead, createdAt } = notification;
  const ago = createdAt ? formatAgo(createdAt, now, i18n.language) : '';

  return (
    <li
      className={`flex gap-3 rounded-card border border-border p-4 ${isRead ? 'bg-surface' : 'bg-primary-soft'}`}
    >
      <span
        aria-hidden="true"
        className={`mt-2 size-2.5 shrink-0 rounded-full ${isRead ? 'bg-transparent' : 'bg-primary'}`}
      />
      <div className="min-w-0 flex-1">
        <p className="font-semibold break-words">
          {!isRead && <span className="sr-only">{t('unread')}: </span>}
          {title}
        </p>
        <p className="mt-1 text-sm break-words text-muted">{message}</p>
        {createdAt && ago && (
          <time dateTime={createdAt} className="mt-2 block text-xs text-muted">
            {ago}
          </time>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          {!isRead && (
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              aria-label={t('markReadFor', { title })}
              onClick={() => onMarkRead(id)}
            >
              {t('markRead')}
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            disabled={busy}
            aria-label={t('removeFor', { title })}
            onClick={() => onRemove(id)}
          >
            {t('remove')}
          </Button>
        </div>
      </div>
    </li>
  );
}
