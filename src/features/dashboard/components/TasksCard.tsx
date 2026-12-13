import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import type { DashboardTask } from '../api/dashboard.schemas';
import { DASHBOARD_NS } from '../i18n';
import { dueState, formatShortDate, parseApiDate } from '../model/format';
import { DashboardCard, EmptyText } from './DashboardCard';

const PRIORITY_STYLES: Record<DashboardTask['priority'], string> = {
  Low: 'bg-priority-low-soft text-priority-low-strong',
  Medium: 'bg-priority-medium-soft text-priority-medium-strong',
  High: 'bg-priority-high-soft text-priority-high',
  Critical: 'bg-priority-high text-primary-foreground',
};

function PriorityBadge({ priority }: { priority: DashboardTask['priority'] }) {
  const { t } = useTranslation(DASHBOARD_NS);
  return (
    <span
      className={cn(
        'shrink-0 rounded-full px-3 py-1 text-xs font-medium',
        PRIORITY_STYLES[priority],
      )}
    >
      {t(`tasks.priority.${priority}`)}
    </span>
  );
}

function useDueLabel(now: Date) {
  const { t, i18n } = useTranslation(DASHBOARD_NS);
  return (dueDate: string | null): string => {
    const due = dueDate ? parseApiDate(dueDate) : null;
    if (!due) return t('tasks.noDue');
    const date = formatShortDate(due, i18n.language);
    const state = dueState(due, now);
    if (state === 'today') return t('tasks.dueToday');
    return state === 'overdue' ? t('tasks.overdue', { date }) : t('tasks.due', { date });
  };
}

export function TasksCard({ tasks, now }: { tasks: readonly DashboardTask[]; now: Date }) {
  const { t } = useTranslation(DASHBOARD_NS);
  const dueLabel = useDueLabel(now);
  return (
    <DashboardCard title={t('tasks.title')}>
      {tasks.length === 0 ? (
        <EmptyText>{t('tasks.empty')}</EmptyText>
      ) : (
        <ul className="flex flex-col gap-3">
          {tasks.map((task) => (
            <li key={task.id} className="rounded-2xl border border-border p-3">
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 font-medium break-words">{task.name}</p>
                <PriorityBadge priority={task.priority} />
              </div>
              <p className="mt-1 text-sm text-muted">
                {[dueLabel(task.dueDate), task.projectName].filter(Boolean).join(' • ')}
              </p>
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}
