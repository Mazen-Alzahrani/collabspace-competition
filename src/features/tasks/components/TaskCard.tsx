import { useTranslation } from 'react-i18next';
import { formatDay } from '@/shared/lib/dates';
import { cn } from '@/shared/lib/cn';
import { Avatar, SelectField } from '@/shared/ui';
import type { Task } from '../api/tasks.schemas';
import { TASKS_NS } from '../i18n';
import { TASK_STATUSES, isTaskStatus, type TaskStatus } from '../model/constants';

const PRIORITY_STYLES: Readonly<Record<string, string>> = {
  Low: 'bg-priority-low-soft text-priority-low-strong',
  Medium: 'bg-priority-medium-soft text-priority-medium-strong',
  High: 'bg-priority-high-soft text-priority-high',
  Critical: 'bg-priority-high text-primary-foreground',
};

interface TaskCardProps {
  task: Task;
  onMove: (task: Task, status: TaskStatus) => void;
  onDragStart: (task: Task) => void;
}

export function TaskCard({ task, onMove, onDragStart }: TaskCardProps) {
  const { t, i18n } = useTranslation(TASKS_NS);
  return (
    // Drag and drop is only a mouse shortcut: every card also has a keyboard-accessible "Move to" select.
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <article
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', String(task.id));
        onDragStart(task);
      }}
      className="flex cursor-grab flex-col gap-3 rounded-2xl bg-field p-4 active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 text-sm font-semibold break-words">{task.name}</h3>
        <span
          className={cn(
            'shrink-0 rounded-full px-3 py-1 text-xs font-medium',
            PRIORITY_STYLES[task.priority] ?? 'bg-field text-muted',
          )}
        >
          {t(`priority.${task.priority}`, { defaultValue: task.priority })}
        </span>
      </div>
      {task.description && <p className="line-clamp-3 text-sm text-muted">{task.description}</p>}
      {task.projectName && <p className="text-xs text-muted">{task.projectName}</p>}
      <div className="flex items-center justify-between gap-2 text-xs text-muted">
        <span className="flex min-w-0 items-center gap-2">
          {task.assignee ? (
            <>
              <Avatar name={task.assignee.name} src={task.assignee.avatarUrl} size="sm" />
              <span className="truncate text-foreground">{task.assignee.name}</span>
            </>
          ) : (
            t('board.unassigned')
          )}
        </span>
        <span className="flex shrink-0 items-center gap-3">
          {task.attachmentsCount > 0 && (
            <span>{t('board.attachments', { count: task.attachmentsCount })}</span>
          )}
          <span>
            {task.dueDate
              ? t('board.due', { date: formatDay(task.dueDate, i18n.language) })
              : t('board.noDue')}
          </span>
        </span>
      </div>
      <SelectField
        hideLabel
        label={t('board.moveTo', { name: task.name })}
        value={isTaskStatus(task.status) ? task.status : ''}
        onChange={(event) => {
          const next = event.target.value;
          if (isTaskStatus(next)) onMove(task, next);
        }}
        className="h-9 bg-surface text-xs"
      >
        {TASK_STATUSES.map((status) => (
          <option key={status} value={status}>
            {t(`status.${status}`)}
          </option>
        ))}
      </SelectField>
    </article>
  );
}
