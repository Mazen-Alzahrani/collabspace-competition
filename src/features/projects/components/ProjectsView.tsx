import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useHasAnyRole } from '@/features/auth';
import { useUrlFilters } from '@/shared/lib/use-url-filters';
import { buttonVariants, SearchIcon, SelectField } from '@/shared/ui';
import { projectListQueryOptions } from '../api/projects.queries';
import { PROJECTS_NS } from '../i18n';
import { PROJECT_CREATOR_ROLES, PROJECT_STATUSES } from '../model/constants';
import { applyListFilters, SORT_KEYS, type SortKey } from '../model/list-view';
import { projectsListSearchSchema } from '../schemas/list-search.schema';
import { ListPagination } from './ListPagination';
import { LoadError, LoadingBlock } from './PageState';
import { ProjectsTable } from './ProjectsTable';

function isSortKey(value: string): value is SortKey {
  return SORT_KEYS.some((key) => key === value);
}

export function ProjectsView() {
  const { t } = useTranslation(PROJECTS_NS);
  const { t: tc } = useTranslation();
  const canCreate = useHasAnyRole(PROJECT_CREATOR_ROLES);
  const [{ page, q, status, sort }, update] = useUrlFilters(projectsListSearchSchema);
  // The search box keeps its own text so typing never waits for the router; the URL follows.
  const [text, setText] = useState(q);
  const { data, isPending, isError, error, refetch } = useQuery(projectListQueryOptions(page));

  const visible = data ? applyListFilters(data.items, { query: text, status, sort }) : [];

  let content;
  if (isPending) {
    content = <LoadingBlock label={tc('loading')} />;
  } else if (isError) {
    content = <LoadError title={t('loadError')} error={error} onRetry={() => void refetch()} />;
  } else if (data.items.length === 0) {
    content = (
      <div className="rounded-card border border-border bg-surface p-10 text-center">
        <p className="font-medium">{t('list.empty')}</p>
        <p className="mt-1 text-sm text-muted">{t('list.emptyHint')}</p>
      </div>
    );
  } else if (visible.length === 0) {
    content = (
      <p className="rounded-card border border-border bg-surface p-10 text-center text-sm text-muted">
        {t('list.noMatches')}
      </p>
    );
  } else {
    content = <ProjectsTable projects={visible} />;
  }

  return (
    <div className="relative flex flex-col gap-6">
      <title>{`${t('title')} · ${tc('appName')}`}</title>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">{t('list.title')}</h1>
        {canCreate && (
          <Link to="/projects/new" className={buttonVariants({ size: 'md' })}>
            {t('list.add')} <span aria-hidden="true">+</span>
          </Link>
        )}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <label className="relative block w-full max-w-md">
          <span className="sr-only">{t('list.search')}</span>
          <SearchIcon className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-foreground" />
          <input
            type="search"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              update({ q: event.target.value });
            }}
            placeholder={t('list.searchPlaceholder')}
            className="h-12 w-full rounded-full border border-border bg-surface ps-12 pe-4 text-sm placeholder:text-muted focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-primary"
          />
        </label>
        <div className="flex gap-3">
          <SelectField
            hideLabel
            label={t('list.status')}
            value={status}
            onChange={(event) => {
              const next = event.target.value;
              update({ status: PROJECT_STATUSES.find((value) => value === next) ?? '', page: 1 });
            }}
            className="h-11 rounded-full bg-surface"
          >
            <option value="">{t('list.allStatuses')}</option>
            {PROJECT_STATUSES.map((option) => (
              <option key={option} value={option}>
                {t(`status.${option}`)}
              </option>
            ))}
          </SelectField>
          <SelectField
            hideLabel
            label={t('list.sort')}
            value={sort}
            onChange={(event) => {
              const next = event.target.value;
              if (isSortKey(next)) update({ sort: next, page: 1 });
            }}
            className="h-11 rounded-full bg-surface"
          >
            {SORT_KEYS.map((key) => (
              <option key={key} value={key}>
                {t(`list.sorts.${key}`)}
              </option>
            ))}
          </SelectField>
        </div>
      </div>

      {content}
      {data && (
        <ListPagination
          page={page}
          lastPage={data.lastPage}
          onPageChange={(next) => update({ page: next })}
        />
      )}
    </div>
  );
}
