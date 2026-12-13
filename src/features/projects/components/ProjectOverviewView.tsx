import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Avatar, ProgressBar } from '@/shared/ui';
import { projectDetailQueryOptions } from '../api/projects.queries';
import type { ProjectDetail } from '../api/projects.schemas';
import { PROJECTS_NS } from '../i18n';
import { formatDay } from '@/shared/lib/dates';
import { PriorityBadge, StatusBadge } from './Badges';
import { Card } from './Card';

function ProgressCard({ project }: { project: ProjectDetail }) {
  const { t } = useTranslation(PROJECTS_NS);
  const { tasks } = project;
  const tiles = [
    { key: 'pending', value: tasks.pending },
    { key: 'inProgress', value: tasks.inProgress },
    { key: 'inReview', value: tasks.inReview },
    { key: 'completed', value: tasks.completed },
  ] as const;
  return (
    <Card title={t('overview.progress')}>
      <p className="text-4xl font-semibold">{Math.round(tasks.completionRate)}%</p>
      <ProgressBar
        value={tasks.completionRate}
        label={t('overview.progressLabel')}
        color="success"
      />
      <p className="text-sm text-muted">{t('overview.completedLabel')}</p>
      <dl className="grid grid-cols-2 gap-3">
        {tiles.map(({ key, value }) => (
          <div key={key} className="rounded-2xl bg-field p-3">
            <dd className="text-lg font-semibold">
              {t('overview.ratio', { value, total: tasks.total })}
            </dd>
            <dt className="text-xs text-muted">{t(`overview.tasks.${key}`)}</dt>
          </div>
        ))}
      </dl>
    </Card>
  );
}

function DetailsCard({ project }: { project: ProjectDetail }) {
  const { t, i18n } = useTranslation(PROJECTS_NS);
  const rows = [
    { key: 'status', value: <StatusBadge status={project.status} /> },
    { key: 'priority', value: <PriorityBadge priority={project.priority} /> },
    { key: 'start', value: formatDay(project.due.startDate, i18n.language) },
    { key: 'deadline', value: formatDay(project.due.deadline, i18n.language) },
    { key: 'totalTasks', value: project.tasks.total },
    { key: 'files', value: project.counts.files },
    { key: 'meetings', value: project.counts.meetings },
    { key: 'teams', value: project.counts.teams },
  ] as const;
  return (
    <Card title={t('overview.details')}>
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map(({ key, value }) => (
          <div key={key}>
            <dt className="text-sm text-muted">{t(`overview.detailLabels.${key}`)}</dt>
            <dd className="mt-1 text-lg font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

function MembersCard({ project }: { project: ProjectDetail }) {
  const { t } = useTranslation(PROJECTS_NS);
  return (
    <Card title={t('overview.members')}>
      {project.members.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted">{t('overview.noMembers')}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {project.members.map((member) => (
            <li key={member.id} className="flex items-center gap-3">
              <Avatar name={member.name} src={member.avatarUrl} />
              <div className="min-w-0">
                <p className="truncate font-medium">{member.name}</p>
                <p className="truncate text-xs text-muted">{member.jobTitle ?? member.role}</p>
              </div>
              <span className="ms-auto rounded-full bg-field px-2 py-0.5 text-xs">
                {member.role}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function ProjectOverviewView({ projectId }: { projectId: number }) {
  const { t } = useTranslation(PROJECTS_NS);
  const { data } = useQuery(projectDetailQueryOptions(projectId));
  if (!data) return null; // ProjectShell shows loading/error before this renders.

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-4">
        <Card title={t('overview.description')}>
          <p className="text-sm leading-relaxed whitespace-pre-line text-muted">
            {data.description ?? t('overview.noDescription')}
          </p>
        </Card>
        <DetailsCard project={data} />
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <ProgressCard project={data} />
        <MembersCard project={data} />
      </div>
    </div>
  );
}
