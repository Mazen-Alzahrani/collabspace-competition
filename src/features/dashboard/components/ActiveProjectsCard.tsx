import { useTranslation } from 'react-i18next';
import { ProgressBar, type ProgressBarProps } from '@/shared/ui';
import type { DashboardProject } from '../api/dashboard.schemas';
import { DASHBOARD_NS } from '../i18n';
import { DashboardCard, EmptyText } from './DashboardCard';

const COLORS: readonly NonNullable<ProgressBarProps['color']>[] = [
  'purple',
  'teal',
  'orange',
  'primary',
];

export function ActiveProjectsCard({ projects }: { projects: readonly DashboardProject[] }) {
  const { t } = useTranslation(DASHBOARD_NS);
  return (
    <DashboardCard title={t('activeProjects.title')}>
      {projects.length === 0 ? (
        <EmptyText>{t('activeProjects.empty')}</EmptyText>
      ) : (
        <ul className="flex flex-col gap-3">
          {projects.map((project, index) => (
            <li key={project.id} className="rounded-2xl border border-border p-3">
              <p className="truncate font-medium">{project.name}</p>
              {/* `progress` is assumed to be 0-100 (like the *_percentage fields); unverified. */}
              <ProgressBar
                value={project.progress}
                label={t('activeProjects.progress', { name: project.name })}
                color={COLORS[index % COLORS.length] ?? 'primary'}
                className="my-2"
              />
              {project.tasksTotal !== null && project.tasksCompleted !== null && (
                <p className="text-xs text-muted">
                  {t('activeProjects.tasks', {
                    completed: project.tasksCompleted,
                    total: project.tasksTotal,
                  })}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}
