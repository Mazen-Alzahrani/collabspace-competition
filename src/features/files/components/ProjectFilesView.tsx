import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, buttonVariants, LoadError, LoadingBlock } from '@/shared/ui';
import { useDownloadFile } from '../api/files.mutations';
import { projectFilesQueryOptions } from '../api/files.queries';
import type { ProjectFile } from '../api/files.schemas';
import { FILES_NS } from '../i18n';
import { FileCard } from './FileCard';

/** How many of the newest files the "Recent Files" row shows. */
const RECENT_COUNT = 3;

const grid = 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3';

/** The Files tab of a project: the newest files, every file, and the way to upload one. */
export function ProjectFilesView({ projectId }: { projectId: number }) {
  const { t } = useTranslation(FILES_NS);
  const { t: tc } = useTranslation();
  const [now] = useState(() => new Date());
  const list = useQuery(projectFilesQueryOptions(projectId));
  const download = useDownloadFile();

  const cards = (files: readonly ProjectFile[], label: string) => (
    <ul aria-label={label} className={grid}>
      {files.map((file) => (
        <FileCard
          key={file.id}
          file={file}
          now={now}
          downloading={download.isPending && download.variables.id === file.id}
          onDownload={(chosen) => download.mutate(chosen)}
        />
      ))}
    </ul>
  );

  return (
    <div className="flex flex-col gap-8">
      {download.isError && download.variables && (
        <Alert>{t('downloadError', { name: download.variables.name })}</Alert>
      )}
      {list.isPending && <LoadingBlock label={tc('loading')} />}
      {list.isError && (
        <LoadError title={t('loadError')} error={list.error} onRetry={() => void list.refetch()} />
      )}

      {list.isSuccess && list.data.files.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold">{t('recent')}</h2>
          {cards(list.data.files.slice(0, RECENT_COUNT), t('recent'))}
        </section>
      )}

      {list.isSuccess && (
        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold">{t('all')}</h2>
            <Link
              to="/projects/$projectId/files/new"
              params={{ projectId: String(projectId) }}
              className={buttonVariants({ size: 'md' })}
            >
              {t('upload')}
              <span aria-hidden="true">+</span>
            </Link>
          </div>
          {list.data.truncated && <p className="text-sm text-muted">{t('truncated')}</p>}
          {list.data.files.length === 0 ? (
            <p className="rounded-card border border-border bg-surface p-10 text-center text-sm text-muted">
              {t('empty')}
            </p>
          ) : (
            cards(list.data.files, t('list'))
          )}
        </section>
      )}
    </div>
  );
}
