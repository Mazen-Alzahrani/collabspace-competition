import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ProgressBar } from '@/shared/ui';
import { projectTeamsQueryOptions } from '../api/projects.queries';
import { PROJECTS_NS } from '../i18n';
import { Card } from './Card';
import { LoadError, LoadingBlock } from './PageState';

export function ProjectTeamsView({ projectId }: { projectId: number }) {
  const { t } = useTranslation(PROJECTS_NS);
  const { t: tc } = useTranslation();
  const { data, isPending, isError, error, refetch } = useQuery(
    projectTeamsQueryOptions(projectId),
  );

  if (isPending) return <LoadingBlock label={tc('loading')} />;
  if (isError) {
    return <LoadError title={t('teams.loadError')} error={error} onRetry={() => void refetch()} />;
  }
  if (data.length === 0) {
    return (
      <p className="rounded-card border border-border bg-surface p-10 text-center text-sm text-muted">
        {t('teams.empty')}
      </p>
    );
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {data.map((team) => (
        <li key={team.id} className="min-w-0">
          <Card title={team.name}>
            <p className="text-sm text-muted">
              {t('teams.completed', { percent: Math.round(team.completion) })}
            </p>
            <ProgressBar value={team.completion} label={t('teams.progress', { name: team.name })} />
            <p className="text-sm">
              {t('teams.tasks', { completed: team.completedTasks, total: team.totalTasks })}
            </p>
          </Card>
        </li>
      ))}
    </ul>
  );
}
