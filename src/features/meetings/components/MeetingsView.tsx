import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useUrlFilters } from '@/shared/lib/use-url-filters';
import { buttonVariants, LoadError, LoadingBlock } from '@/shared/ui';
import { MAX_MEETING_PAGES } from '../api/meetings.api';
import { meetingListQueryOptions } from '../api/meetings.queries';
import { MEETINGS_NS } from '../i18n';
import { formatWeekRange } from '../model/format';
import { addDays, meetingsOn, startOfWeek, toDay, weekDays } from '../model/week';
import { weekSearchSchema } from '../schemas/week-search.schema';
import { DayColumn } from './DayColumn';
import { WeekToolbar } from './WeekToolbar';

const MEETINGS_PER_PAGE = 15;

export function MeetingsView() {
  const { t, i18n } = useTranslation(MEETINGS_NS);
  const { t: tc } = useTranslation();
  const { data, isPending, isError, error, refetch } = useQuery(meetingListQueryOptions());
  const [{ week }, update] = useUrlFilters(weekSearchSchema);
  const [today] = useState(() => toDay(new Date()));

  const currentWeek = startOfWeek(today);
  const start = startOfWeek(week ?? today);
  // The current week is the default, so it keeps a clean address.
  const goTo = (next: string) => update({ week: next === currentWeek ? undefined : next });

  let content;
  if (isPending) {
    content = <LoadingBlock label={tc('loading')} />;
  } else if (isError) {
    content = <LoadError title={t('loadError')} error={error} onRetry={() => void refetch()} />;
  } else {
    content = (
      <>
        {data.truncated && (
          <p role="note" className="text-sm text-muted">
            {t('truncated', { count: MAX_MEETING_PAGES * MEETINGS_PER_PAGE })}
          </p>
        )}
        <ol
          aria-label={t('week.label', { range: formatWeekRange(start, i18n.language) })}
          className="grid gap-3 md:grid-cols-2 xl:grid-cols-7"
        >
          {weekDays(start).map((day) => (
            <li key={day}>
              <DayColumn
                day={day}
                meetings={meetingsOn(data.meetings, day)}
                isToday={day === today}
              />
            </li>
          ))}
        </ol>
      </>
    );
  }

  return (
    <div className="relative flex flex-col gap-6">
      <title>{`${t('title')} · ${tc('appName')}`}</title>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">{t('title')}</h1>
        <Link to="/meetings/new" className={buttonVariants({ size: 'md' })}>
          {t('toolbar.add')} <span aria-hidden="true">+</span>
        </Link>
      </div>
      <WeekToolbar
        start={start}
        isCurrentWeek={start === currentWeek}
        onPrevious={() => goTo(addDays(start, -7))}
        onNext={() => goTo(addDays(start, 7))}
        onToday={() => goTo(currentWeek)}
      />
      {content}
    </div>
  );
}
