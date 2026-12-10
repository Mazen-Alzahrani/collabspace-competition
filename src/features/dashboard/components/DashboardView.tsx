import { useQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { errorMessageKey } from '@/shared/i18n';
import { toAppError } from '@/shared/lib/app-error';
import { Alert, Button } from '@/shared/ui';
import { dashboardQueryOptions } from '../api/dashboard.queries';
import { DASHBOARD_NS } from '../i18n';
import type { DashboardPeriod } from '../model/periods';
import { ActiveProjectsCard } from './ActiveProjectsCard';
import { AskAiCard } from './AskAiCard';
import { DashboardSkeleton } from './DashboardSkeleton';
import { MeetingsCard } from './MeetingsCard';
import { ProjectOverviewChart } from './ProjectOverviewChart';
import { RecentFilesCard } from './RecentFilesCard';
import { StatCards } from './StatCards';
import { TasksCard } from './TasksCard';
import { TeamsCard } from './TeamsCard';

function Page({ children }: { children: ReactNode }) {
  const { t } = useTranslation(DASHBOARD_NS);
  const { t: tc } = useTranslation();
  return (
    <div className="relative">
      <title>{`${t('title')} · ${tc('appName')}`}</title>
      <h1 className="sr-only">{t('title')}</h1>
      {children}
    </div>
  );
}

export function DashboardView() {
  const { t } = useTranslation(DASHBOARD_NS);
  const { t: tc } = useTranslation();
  const [period, setPeriod] = useState<DashboardPeriod>('year');
  const [now] = useState(() => new Date());
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useQuery(
    dashboardQueryOptions(period),
  );

  if (isPending) {
    return (
      <Page>
        <DashboardSkeleton />
      </Page>
    );
  }
  if (isError) {
    return (
      <Page>
        <Alert className="mx-auto flex max-w-xl flex-col items-start gap-3">
          <p>{t('loadError')}</p>
          <p className="text-muted">{tc(errorMessageKey(toAppError(error).kind))}</p>
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            {tc('actions.retry')}
          </Button>
        </Alert>
      </Page>
    );
  }

  return (
    <Page>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCards stats={data.taskStats} />
        <ProjectOverviewChart
          period={period}
          onPeriodChange={setPeriod}
          points={data.chart.points}
          isRefreshing={isPlaceholderData}
        />
        <ActiveProjectsCard projects={data.activeProjects.items} />
        <RecentFilesCard files={data.recentFiles.items} />
        <TasksCard tasks={data.tasks.items} now={now} />
        <TeamsCard teams={data.teams.items} />
        <MeetingsCard meetings={data.upcomingMeetings} now={now} />
        <AskAiCard />
      </div>
    </Page>
  );
}
