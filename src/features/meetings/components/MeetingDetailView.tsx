import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { formatDay } from '@/shared/lib/dates';
import { Avatar, buttonVariants, LoadError, LoadingBlock } from '@/shared/ui';
import { meetingQueryOptions } from '../api/meetings.queries';
import { MEETINGS_NS } from '../i18n';
import { isMeetingStatus } from '../model/constants';
import { formatTimeRange } from '../model/format';

export function MeetingDetailView({ meetingId }: { meetingId: number }) {
  const { t, i18n } = useTranslation(MEETINGS_NS);
  const { t: tc } = useTranslation();
  const { data, isPending, isError, error, refetch } = useQuery(meetingQueryOptions(meetingId));

  if (isPending) return <LoadingBlock label={tc('loading')} />;
  if (isError) {
    return (
      <LoadError title={t('detail.loadError')} error={error} onRetry={() => void refetch()}>
        <Link to="/meetings" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
          {t('create.back')}
        </Link>
      </LoadError>
    );
  }

  const facts = [
    { key: 'project', value: data.projectName ?? '–' },
    { key: 'date', value: formatDay(data.date, i18n.language) },
    {
      key: 'time',
      value: formatTimeRange(data.date, data.startTime, data.endTime, i18n.language),
    },
    {
      key: 'status',
      value: isMeetingStatus(data.status) ? t(`status.${data.status}`) : data.status,
    },
  ] as const;

  return (
    <div className="relative flex flex-col gap-6">
      <title>{`${data.title} · ${t('title')} · ${tc('appName')}`}</title>
      <nav aria-label={t('detail.breadcrumb')} className="text-base text-muted">
        <Link to="/meetings" className="hover:text-foreground hover:underline">
          {t('title')}
        </Link>
        <span aria-hidden="true" className="mx-1 inline-block rtl:-scale-x-100">
          ›
        </span>
        <span aria-current="page" className="text-foreground">
          {data.title}
        </span>
      </nav>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-3xl font-semibold">{data.title}</h1>
        {data.link && data.status === 'Scheduled' ? (
          <a
            href={data.link}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ size: 'md' })}
          >
            {t('detail.join')}
            <span className="sr-only"> {t('card.newTab')}</span>
          </a>
        ) : (
          <p className="text-sm text-muted">{t('detail.noLink')}</p>
        )}
      </div>
      <dl className="grid gap-4 rounded-card border border-border bg-surface p-6 sm:grid-cols-2 lg:grid-cols-4">
        {facts.map((fact) => (
          <div key={fact.key}>
            <dt className="text-sm text-muted">{t(`detail.${fact.key}`)}</dt>
            <dd className="mt-1 font-medium">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="meeting-description"
          className="rounded-card border border-border bg-surface p-6"
        >
          <h2 id="meeting-description" className="mb-3 text-lg font-semibold">
            {t('detail.description')}
          </h2>
          <p className="text-sm whitespace-pre-line">
            {data.description ?? t('detail.noDescription')}
          </p>
        </section>
        <section
          aria-labelledby="meeting-participants"
          className="rounded-card border border-border bg-surface p-6"
        >
          <h2 id="meeting-participants" className="mb-3 text-lg font-semibold">
            {t('detail.participants')}
          </h2>
          {data.participants.length === 0 ? (
            <p className="text-sm text-muted">{t('detail.noParticipants')}</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {data.participants.map((participant) => (
                <li key={participant.id} className="flex items-center gap-3">
                  <Avatar name={participant.name} src={participant.avatarUrl} size="sm" />
                  <span className="text-sm">{participant.name}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
