import { useTranslation } from 'react-i18next';
import type { DashboardFile } from '../api/dashboard.schemas';
import { DASHBOARD_NS } from '../i18n';
import { formatShortDate, parseApiDate } from '../model/format';
import { DashboardCard, EmptyText } from './DashboardCard';

function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1, dot + 5).toUpperCase() : 'FILE';
}

/** Read-only list: downloads arrive with the Files feature (the download URL may need auth). */
export function RecentFilesCard({ files }: { files: readonly DashboardFile[] }) {
  const { t, i18n } = useTranslation(DASHBOARD_NS);
  return (
    <DashboardCard title={t('files.title')}>
      {files.length === 0 ? (
        <EmptyText>{t('files.empty')}</EmptyText>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {files.map((file) => {
            const created = file.createdAt ? parseApiDate(file.createdAt) : null;
            const meta = [
              file.uploadedBy ? t('files.by', { name: file.uploadedBy }) : null,
              created ? formatShortDate(created, i18n.language) : null,
              file.sizeLabel,
            ].filter(Boolean);
            return (
              <li key={file.id} className="flex items-center gap-3 py-3">
                <span
                  aria-hidden="true"
                  className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-[10px] font-bold text-primary"
                >
                  {extensionOf(file.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-medium">{file.name}</p>
                  <p className="truncate text-xs text-muted">{meta.join(' • ')}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardCard>
  );
}
