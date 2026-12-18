import { useTranslation } from 'react-i18next';
import { formatAgo } from '@/shared/lib/dates';
import { Button, DownloadIcon } from '@/shared/ui';
import type { ProjectFile } from '../api/files.schemas';
import { FILES_NS } from '../i18n';
import { FileBadge } from './FileBadge';

interface FileCardProps {
  file: ProjectFile;
  now: Date;
  downloading: boolean;
  onDownload: (file: ProjectFile) => void;
}

export function FileCard({ file, now, downloading, onDownload }: FileCardProps) {
  const { t, i18n } = useTranslation(FILES_NS);
  const ago = file.createdAt ? formatAgo(file.createdAt, now, i18n.language) : '';
  const details = [file.sizeLabel, ago].filter(Boolean).join(' • ');

  return (
    <li className="flex min-w-0 items-center gap-3 rounded-2xl border border-border-strong bg-surface p-4">
      <FileBadge name={file.name} />
      <div className="min-w-0 flex-1">
        <p className="font-medium break-words">{file.name}</p>
        <p className="text-sm break-words">
          {t('by', { name: file.uploadedBy ?? t('unknownUploader') })}
        </p>
        {details && <p className="text-xs text-muted">{details}</p>}
      </div>
      <Button
        variant="ghost"
        className="size-11 shrink-0 px-0"
        aria-label={t('download', { name: file.name })}
        loading={downloading}
        onClick={() => onDownload(file)}
      >
        <DownloadIcon width={22} height={22} />
      </Button>
    </li>
  );
}
