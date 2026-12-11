import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { ProgressBar } from '@/shared/ui';
import type { ProjectListItem } from '../api/projects.schemas';
import { PROJECTS_NS } from '../i18n';
import { formatDay } from '@/shared/lib/dates';
import { PriorityBadge, StatusBadge } from './Badges';

const head = 'px-4 py-3 text-start text-sm font-semibold text-muted';
const cell = 'px-4 py-4 text-sm';

export function ProjectsTable({ projects }: { projects: readonly ProjectListItem[] }) {
  const { t, i18n } = useTranslation(PROJECTS_NS);
  return (
    // `relative` keeps absolutely-positioned content inside the scroll area on small screens.
    <div className="relative overflow-x-auto rounded-card border border-border bg-surface">
      <table className="w-full min-w-[44rem] border-collapse">
        <caption className="sr-only">{t('list.caption')}</caption>
        <thead>
          <tr className="border-b border-border">
            <th scope="col" className={head}>
              {t('list.columns.name')}
            </th>
            <th scope="col" className={head}>
              {t('list.columns.start')}
            </th>
            <th scope="col" className={head}>
              {t('list.columns.deadline')}
            </th>
            <th scope="col" className={head}>
              {t('list.columns.status')}
            </th>
            <th scope="col" className={head}>
              {t('list.columns.progress')}
            </th>
            <th scope="col" className={head}>
              {t('list.columns.priority')}
            </th>
          </tr>
        </thead>
        <tbody>
          {projects.map((project) => (
            <tr key={project.id} className="border-b border-border last:border-b-0 hover:bg-field">
              <th scope="row" className={`${cell} text-start font-medium`}>
                <Link
                  to="/projects/$projectId"
                  params={{ projectId: String(project.id) }}
                  className="text-foreground hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {project.name}
                </Link>
              </th>
              <td className={cell}>{formatDay(project.startDate, i18n.language)}</td>
              <td className={cell}>{formatDay(project.deadline, i18n.language)}</td>
              <td className={cell}>
                <StatusBadge status={project.status} />
              </td>
              <td className={cell}>
                <div className="flex min-w-32 items-center gap-2">
                  <ProgressBar
                    value={project.progress}
                    label={t('list.progress', { name: project.name })}
                  />
                  <span className="w-10 shrink-0 text-xs text-muted">
                    {Math.round(project.progress)}%
                  </span>
                </div>
              </td>
              <td className={cell}>
                <PriorityBadge priority={project.priority} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
