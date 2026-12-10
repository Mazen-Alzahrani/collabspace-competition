import { useTranslation } from 'react-i18next';
import { Avatar } from '@/shared/ui';
import type { DashboardMeeting } from '../api/dashboard.schemas';
import { DASHBOARD_NS } from '../i18n';
import { formatShortDate, formatTimeRange, isSameDay, parseApiDate } from '../model/format';
import { DashboardCard, EmptyText } from './DashboardCard';

const MAX_AVATARS = 3;

export function MeetingsCard({
  meetings,
  now,
}: {
  meetings: readonly DashboardMeeting[];
  now: Date;
}) {
  const { t, i18n } = useTranslation(DASHBOARD_NS);
  return (
    <DashboardCard title={t('meetings.title')}>
      {meetings.length === 0 ? (
        <EmptyText>{t('meetings.empty')}</EmptyText>
      ) : (
        <ul className="flex flex-col gap-3">
          {meetings.map((meeting) => {
            const date = parseApiDate(meeting.date);
            const dateLabel = !date
              ? meeting.date
              : isSameDay(date, now)
                ? t('meetings.today')
                : formatShortDate(date, i18n.language);
            const shown = meeting.participants.slice(0, MAX_AVATARS);
            const extra = meeting.participants.length - shown.length;
            return (
              <li key={meeting.id} className="relative rounded-2xl border border-border p-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 font-medium break-words">{meeting.title}</p>
                  <p className="shrink-0 text-sm text-muted">{dateLabel}</p>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex items-center">
                    {shown.map((person) => (
                      <Avatar
                        key={person.id}
                        name={person.name}
                        src={person.avatarUrl}
                        size="sm"
                        className="-ms-2 ring-2 ring-surface first:ms-0"
                      />
                    ))}
                    {extra > 0 && <span className="ms-2 text-xs text-muted">+{extra}</span>}
                    <span className="sr-only">
                      {t('meetings.participants', { count: meeting.participants.length })}
                    </span>
                  </div>
                  <p className="text-sm text-muted">
                    {formatTimeRange(meeting.startTime, meeting.endTime)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardCard>
  );
}
