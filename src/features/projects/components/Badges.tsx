import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { PROJECTS_NS } from '../i18n';

const base = 'inline-block shrink-0 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap';

const STATUS_STYLES: Readonly<Record<string, string>> = {
  Pending: 'bg-field text-muted',
  'In Progress': 'bg-primary-soft text-primary',
  'On Hold': 'bg-priority-medium-soft text-priority-medium-strong',
  Completed: 'bg-priority-low-soft text-priority-low-strong',
  Cancelled: 'bg-priority-high-soft text-priority-high',
};

const PRIORITY_STYLES: Readonly<Record<string, string>> = {
  Low: 'bg-priority-low-soft text-priority-low-strong',
  Medium: 'bg-priority-medium-soft text-priority-medium-strong',
  High: 'bg-priority-high-soft text-priority-high',
  Critical: 'bg-priority-high text-primary-foreground',
};

/** Unknown values from the API are shown as they are, with neutral colours. */
export function StatusBadge({ status }: { status: string }) {
  const { t } = useTranslation(PROJECTS_NS);
  return (
    <span className={cn(base, STATUS_STYLES[status] ?? STATUS_STYLES['Pending'])}>
      {t(`status.${status}`, { defaultValue: status })}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const { t } = useTranslation(PROJECTS_NS);
  return (
    <span className={cn(base, PRIORITY_STYLES[priority] ?? STATUS_STYLES['Pending'])}>
      {t(`priority.${priority}`, { defaultValue: priority })}
    </span>
  );
}
