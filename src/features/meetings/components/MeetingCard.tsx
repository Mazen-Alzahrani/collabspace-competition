import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { Avatar } from '@/shared/ui';
import type { Meeting } from '../api/meetings.schemas';
import { MEETINGS_NS } from '../i18n';
import { isMeetingStatus } from '../model/constants';
import { formatTimeRange } from '../model/format';

const VISIBLE_AVATARS = 3;

export function MeetingCard({ meeting }: { meeting: Meeting }) {
  const { t, i18n } = useTranslation(MEETINGS_NS);
  const shown = meeting.participants.slice(0, VISIBLE_AVATARS);
  const isScheduled = meeting.status === 'Scheduled';

  return (
    <article
      className={cn(
        'flex flex-col gap-2 rounded-xl bg-surface p-3 shadow-sm',
        !isScheduled && 'opacity-75',
      )}
    >
      <h3 className="text-sm font-medium">
        <Link
          to="/meetings/$meetingId"
          params={{ meetingId: String(meeting.id) }}
          className="hover:underline"
        >
          {meeting.title}
        </Link>
      </h3>
      <p className="text-xs text-muted">
        {formatTimeRange(meeting.date, meeting.startTime, meeting.endTime, i18n.language)}
      </p>
      {!isScheduled && (
        <p className="text-xs font-medium text-muted">
          {isMeetingStatus(meeting.status) ? t(`status.${meeting.status}`) : meeting.status}
        </p>
      )}
      <div className="flex items-center gap-2">
        <span className="flex -space-x-2 rtl:space-x-reverse">
          {shown.map((participant) => (
            <Avatar
              key={participant.id}
              name={participant.name}
              src={participant.avatarUrl}
              size="sm"
              className="ring-2 ring-surface"
            />
          ))}
        </span>
        <span className="text-xs text-muted">
          {t('card.participants', { count: meeting.participantsCount })}
        </span>
      </div>
      {isScheduled && meeting.link && (
        <a
          href={meeting.link}
          target="_blank"
          rel="noopener noreferrer"
          className="self-start text-xs font-medium text-primary hover:underline"
        >
          {t('card.join')}
          <span className="sr-only">
            {' '}
            {meeting.title} {t('card.newTab')}
          </span>
        </a>
      )}
    </article>
  );
}
