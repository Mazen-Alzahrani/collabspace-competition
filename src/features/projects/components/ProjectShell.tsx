import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { buttonVariants, ProgressBar } from '@/shared/ui';
import { projectDetailQueryOptions } from '../api/projects.queries';
import type { ProjectDetail } from '../api/projects.schemas';
import { PROJECTS_NS } from '../i18n';
import { formatDay } from '@/shared/lib/dates';
import { elapsedPercent } from '../model/format';
import { LoadError, LoadingBlock } from './PageState';

const tab = 'block border-b-2 px-5 py-3 text-base whitespace-nowrap transition-colors';

function DueDateCard({ project }: { project: ProjectDetail }) {
  const { t, i18n } = useTranslation(PROJECTS_NS);
  const [now] = useState(() => new Date());
  return (
    <section
      aria-label={t('detail.due.title')}
      className="w-full rounded-2xl border border-border bg-surface p-4 shadow-sm sm:w-80"
    >
      <h2 className="text-sm font-medium">{t('detail.due.title')}</h2>
      <ProgressBar
        value={elapsedPercent(project.due.startDate, project.due.deadline, now)}
        label={t('detail.due.progress')}
        className="my-2"
      />
      <dl className="flex justify-between gap-3 text-xs">
        <div className="flex gap-1">
          <dt className="text-muted">{t('detail.due.start')}</dt>
          <dd>{formatDay(project.due.startDate, i18n.language)}</dd>
        </div>
        <div className="flex gap-1">
          <dt className="text-muted">{t('detail.due.deadline')}</dt>
          <dd>{formatDay(project.due.deadline, i18n.language)}</dd>
        </div>
      </dl>
      <p className={cn('mt-2 text-xs', project.due.isOverdue ? 'text-danger' : 'text-muted')}>
        {project.due.isOverdue
          ? t('detail.due.overdue')
          : t('detail.due.remaining', { count: Math.max(0, project.due.daysRemaining) })}
      </p>
    </section>
  );
}

function Tabs({ projectId }: { projectId: number }) {
  const { t } = useTranslation(PROJECTS_NS);
  const params = { projectId: String(projectId) };
  const active = 'border-primary text-primary';
  const idle = 'border-transparent text-muted hover:text-foreground';
  return (
    <nav aria-label={t('detail.tabs.label')} className="border-b border-border">
      <ul className="relative flex overflow-x-auto">
        <li>
          <Link
            to="/projects/$projectId"
            params={params}
            activeOptions={{ exact: true }}
            className={cn(tab, idle)}
            activeProps={{ className: cn(tab, active) }}
          >
            {t('detail.tabs.overview')}
          </Link>
        </li>
        <li>
          <Link
            to="/projects/$projectId/tasks"
            params={params}
            className={cn(tab, idle)}
            activeProps={{ className: cn(tab, active) }}
          >
            {t('detail.tabs.tasks')}
          </Link>
        </li>
        <li>
          <Link
            to="/projects/$projectId/teams"
            params={params}
            className={cn(tab, idle)}
            activeProps={{ className: cn(tab, active) }}
          >
            {t('detail.tabs.teams')}
          </Link>
        </li>
        <li>
          <span
            aria-disabled="true"
            className={cn(tab, 'cursor-not-allowed border-transparent text-muted')}
          >
            {t('detail.tabs.files')}
            <span className="sr-only"> {t('detail.tabs.comingSoon')}</span>
          </span>
        </li>
      </ul>
    </nav>
  );
}

/** Header (name, completion, due date) and tabs shared by every project section. */
export function ProjectShell({ projectId, children }: { projectId: number; children: ReactNode }) {
  const { t } = useTranslation(PROJECTS_NS);
  const { t: tc } = useTranslation();
  const { data, isPending, isError, error, refetch } = useQuery(
    projectDetailQueryOptions(projectId),
  );

  if (isPending) return <LoadingBlock label={tc('loading')} />;
  if (isError) {
    return (
      <LoadError title={t('detail.loadError')} error={error} onRetry={() => void refetch()}>
        <Link to="/projects" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
          {t('create.back')}
        </Link>
      </LoadError>
    );
  }

  return (
    <div className="relative flex flex-col gap-6">
      <title>{`${data.name} · ${t('title')} · ${tc('appName')}`}</title>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <nav aria-label={t('detail.breadcrumb')} className="text-base text-muted">
            <Link to="/projects" className="hover:text-foreground hover:underline">
              {t('title')}
            </Link>
            <span aria-hidden="true" className="mx-1 inline-block rtl:-scale-x-100">
              ›
            </span>
            <span aria-current="page" className="text-foreground">
              {data.name}
            </span>
          </nav>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-4xl font-semibold break-words">{data.name}</h1>
            <span className="rounded-full bg-priority-low-soft px-3 py-1 text-sm text-priority-low-strong">
              {t('detail.completed', { percent: Math.round(data.progress) })}
            </span>
          </div>
        </div>
        <DueDateCard project={data} />
      </div>
      <Tabs projectId={projectId} />
      {children}
    </div>
  );
}
