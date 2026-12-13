import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { errorMessageKey } from '@/shared/i18n';
import { Alert, Button, LoadError, LoadingBlock } from '@/shared/ui';
import { useDeleteNotification, useMarkAllRead, useMarkRead } from '../api/notifications.mutations';
import { notificationListQueryOptions } from '../api/notifications.queries';
import { NOTIFICATIONS_NS } from '../i18n';
import { NotificationItem } from './NotificationItem';

export function NotificationsView() {
  const { t } = useTranslation(NOTIFICATIONS_NS);
  const { t: tc } = useTranslation();
  const [now] = useState(() => new Date());
  const list = useQuery(notificationListQueryOptions());
  const markRead = useMarkRead();
  const markAll = useMarkAllRead();
  const remove = useDeleteNotification();

  const failure = [markRead, markAll, remove].find((action) => action.isError)?.error;
  const hasUnread = list.data?.some((notification) => !notification.isRead) ?? false;
  const busyId = (action: { isPending: boolean; variables: string | undefined }) =>
    action.isPending ? action.variables : undefined;
  const busyIds = [busyId(markRead), busyId(remove)];

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <title>{`${t('title')} · ${tc('appName')}`}</title>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">{t('title')}</h1>
        <Button
          variant="outline"
          disabled={!hasUnread}
          loading={markAll.isPending}
          onClick={() => markAll.mutate(undefined)}
        >
          {t('markAll')}
        </Button>
      </div>

      {failure && (
        <Alert>
          {t('actionError')} {tc(errorMessageKey(failure.kind))}
        </Alert>
      )}

      {list.isPending && <LoadingBlock label={tc('loading')} />}
      {list.isError && (
        <LoadError title={t('loadError')} error={list.error} onRetry={() => void list.refetch()} />
      )}
      {list.data?.length === 0 && (
        <p className="rounded-card border border-border bg-surface p-10 text-center text-muted">
          {t('empty')}
        </p>
      )}
      {list.data && list.data.length > 0 && (
        <ul aria-label={t('list')} className="flex flex-col gap-3">
          {list.data.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              now={now}
              busy={busyIds.includes(notification.id) || markAll.isPending}
              onMarkRead={(id) => markRead.mutate(id)}
              onRemove={(id) => remove.mutate(id)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
