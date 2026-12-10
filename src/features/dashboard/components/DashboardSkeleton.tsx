import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';

const BLOCKS = [
  { id: 'stat-1', className: 'h-36' },
  { id: 'stat-2', className: 'h-36' },
  { id: 'stat-3', className: 'h-36' },
  { id: 'stat-4', className: 'h-36' },
  { id: 'chart', className: 'h-80 md:col-span-2' },
  { id: 'projects', className: 'h-80' },
  { id: 'files', className: 'h-80' },
  { id: 'tasks', className: 'h-72' },
  { id: 'teams', className: 'h-72' },
  { id: 'meetings', className: 'h-72' },
  { id: 'ai', className: 'h-72' },
] as const;

export function DashboardSkeleton() {
  const { t } = useTranslation();
  return (
    <div className="relative grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <output className="sr-only">{t('loading')}</output>
      {BLOCKS.map((block) => (
        <div
          key={block.id}
          aria-hidden="true"
          className={cn('animate-pulse rounded-card bg-border/60', block.className)}
        />
      ))}
    </div>
  );
}
