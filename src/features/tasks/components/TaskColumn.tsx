import { Link } from '@tanstack/react-router';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import type { Task } from '../api/tasks.schemas';
import { TASKS_NS } from '../i18n';
import type { TaskStatus } from '../model/constants';
import { TaskCard } from './TaskCard';

const HEADER_STYLES: Record<TaskStatus, string> = {
  Pending: 'bg-surface',
  'In Progress': 'bg-status-progress',
  'In Review': 'bg-status-review',
  Completed: 'bg-status-done',
};

interface TaskColumnProps {
  status: TaskStatus;
  tasks: readonly Task[];
  isFiltered: boolean;
  onMove: (task: Task, status: TaskStatus) => void;
  onDragStart: (task: Task) => void;
  /** Called when a card is dropped on this column. */
  onDropTask: (status: TaskStatus) => void;
}

export function TaskColumn({
  status,
  tasks,
  isFiltered,
  onMove,
  onDragStart,
  onDropTask,
}: TaskColumnProps) {
  const { t } = useTranslation(TASKS_NS);
  const headingId = useId();
  const [isOver, setIsOver] = useState(false);

  return (
    // Drop target for the mouse shortcut; moving via the card's "Move to" select works without it.
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <section
      aria-labelledby={headingId}
      onDragOver={(event) => {
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsOver(false);
        onDropTask(status);
      }}
      className={cn(
        'flex min-w-0 flex-col overflow-hidden rounded-card border border-border bg-surface',
        isOver && 'border-primary outline-2 outline-primary',
      )}
    >
      <div
        className={cn('flex items-center justify-between gap-2 px-5 py-4', HEADER_STYLES[status])}
      >
        <h2 id={headingId} className="text-sm font-semibold">
          {t(`columns.${status}`)}
        </h2>
        <span className="text-xs text-muted">{t('board.count', { count: tasks.length })}</span>
      </div>
      <div className="flex flex-col gap-3 p-4">
        <Link
          to="/tasks/new"
          search={{ status }}
          className="rounded-full border border-dashed border-primary px-4 py-3 text-center text-sm font-medium text-primary hover:bg-primary-soft"
        >
          {t('board.addTask')} <span aria-hidden="true">+</span>
        </Link>
        {tasks.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">
            {isFiltered ? t('board.noMatches') : t('board.empty')}
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {tasks.map((task) => (
              <li key={task.id}>
                <TaskCard task={task} onMove={onMove} onDragStart={onDragStart} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
