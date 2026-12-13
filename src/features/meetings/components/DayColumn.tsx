import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import type { Meeting } from '../api/meetings.schemas';
import { MEETINGS_NS } from '../i18n';
import { formatDayHeading } from '../model/format';
import { MeetingCard } from './MeetingCard';

interface DayColumnProps {
  day: string;
  meetings: Meeting[];
  isToday: boolean;
}

export function DayColumn({ day, meetings, isToday }: DayColumnProps) {
  const { t, i18n } = useTranslation(MEETINGS_NS);
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      aria-current={isToday ? 'date' : undefined}
      className={cn(
        'flex min-h-24 flex-col gap-2 rounded-card border border-border p-3',
        isToday ? 'bg-primary-soft' : 'bg-field',
      )}
    >
      <h2 id={headingId} className="text-sm font-semibold">
        <time dateTime={day}>{formatDayHeading(day, i18n.language)}</time>
        {isToday && (
          <span className="ms-2 text-xs font-normal text-primary">{t('week.today')}</span>
        )}
      </h2>
      {meetings.length === 0 ? (
        <p className="text-xs text-muted">{t('week.empty')}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {meetings.map((meeting) => (
            <li key={meeting.id}>
              <MeetingCard meeting={meeting} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
