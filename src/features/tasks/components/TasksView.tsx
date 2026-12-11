import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '@/features/auth';
import { errorMessageKey } from '@/shared/i18n';
import { toAppError } from '@/shared/lib/app-error';
import { useUrlFilters } from '@/shared/lib/use-url-filters';
import { Alert, Button, buttonVariants, SearchIcon, SelectField } from '@/shared/ui';
import { MAX_TASK_PAGES } from '../api/tasks.api';
import { useMoveTask } from '../api/tasks.mutations';
import { taskBoardQueryOptions } from '../api/tasks.queries';
import type { Task } from '../api/tasks.schemas';
import { TASKS_NS } from '../i18n';
import { boardSearchSchema } from '../schemas/board-search.schema';
import {
  applyBoardFilters,
  groupByStatus,
  projectOptions,
  type BoardFilters,
} from '../model/board';
import { TASK_STATUSES, type TaskStatus } from '../model/constants';
import { TaskColumn } from './TaskColumn';

interface TasksViewProps {
  /** Fixes the board to one project (used inside a project page). */
  projectId?: number;
}

export function TasksView({ projectId }: TasksViewProps) {
  const { t } = useTranslation(TASKS_NS);
  const { t: tc } = useTranslation();
  const { data: me } = useCurrentUser();
  const { data, isPending, isError, error, refetch } = useQuery(taskBoardQueryOptions());
  const moveTask = useMoveTask();
  const dragged = useRef<Task | null>(null);
  const [{ q, project, mine }, update] = useUrlFilters(boardSearchSchema);
  // The search box keeps its own text so typing never waits for the router; the URL follows.
  const [text, setText] = useState(q);
  const filters: BoardFilters = {
    query: text,
    projectId: projectId ?? project ?? null,
    mineOnly: mine,
  };

  const move = (task: Task, status: TaskStatus) => {
    if (task.status !== status) moveTask.mutate({ id: task.id, status });
  };

  if (isPending) {
    return (
      <output className="block rounded-card border border-border bg-surface p-10 text-center text-sm text-muted">
        {tc('loading')}
      </output>
    );
  }
  if (isError) {
    return (
      <Alert className="mx-auto flex max-w-xl flex-col items-start gap-3">
        <p>{t('loadError')}</p>
        <p className="text-muted">{tc(errorMessageKey(toAppError(error).kind))}</p>
        <Button variant="outline" size="sm" onClick={() => void refetch()}>
          {tc('actions.retry')}
        </Button>
      </Alert>
    );
  }

  const visible = applyBoardFilters(data.tasks, filters, me?.user.id ?? null);
  const columns = groupByStatus(visible);
  const projects = projectOptions(data.tasks);
  const isFiltered = visible.length !== data.tasks.length;

  return (
    <div className="relative flex flex-col gap-6">
      <title>{`${t('title')} · ${tc('appName')}`}</title>
      <h1 className="sr-only">{t('title')}</h1>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <label className="relative block w-full max-w-md min-w-56 sm:w-80">
            <span className="sr-only">{t('toolbar.search')}</span>
            <SearchIcon className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-foreground" />
            <input
              type="search"
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                update({ q: event.target.value });
              }}
              placeholder={t('toolbar.searchPlaceholder')}
              className="h-12 w-full rounded-full border border-border bg-field ps-12 pe-4 text-sm placeholder:text-muted focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-primary"
            />
          </label>
          {projectId === undefined && (
            <SelectField
              hideLabel
              label={t('toolbar.project')}
              value={filters.projectId === null ? '' : String(filters.projectId)}
              onChange={(event) =>
                update({ project: event.target.value ? Number(event.target.value) : undefined })
              }
              className="h-11 rounded-full bg-surface"
            >
              <option value="">{t('toolbar.allProjects')}</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </SelectField>
          )}
          <Button
            variant={mine ? 'primary' : 'outline'}
            size="sm"
            className="h-11"
            aria-pressed={mine}
            onClick={() => update({ mine: !mine })}
          >
            {t('toolbar.mine')}
          </Button>
        </div>
        <Link to="/tasks/new" search={{}} className={buttonVariants({ size: 'md' })}>
          {t('toolbar.create')} <span aria-hidden="true">+</span>
        </Link>
      </div>

      {data.truncated && <Alert>{t('truncated', { count: MAX_TASK_PAGES * 15 })}</Alert>}
      {moveTask.isError && <Alert>{t('moveError')}</Alert>}

      <div aria-label={t('board.label')} className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {TASK_STATUSES.map((status) => (
          <TaskColumn
            key={status}
            status={status}
            tasks={columns[status]}
            isFiltered={isFiltered}
            onMove={move}
            onDragStart={(task) => {
              dragged.current = task;
            }}
            onDropTask={(target) => {
              if (dragged.current) move(dragged.current, target);
              dragged.current = null;
            }}
          />
        ))}
      </div>
    </div>
  );
}
