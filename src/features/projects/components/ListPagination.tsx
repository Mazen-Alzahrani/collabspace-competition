import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui';
import { PROJECTS_NS } from '../i18n';

interface ListPaginationProps {
  page: number;
  lastPage: number;
  onPageChange: (page: number) => void;
}

export function ListPagination({ page, lastPage, onPageChange }: ListPaginationProps) {
  const { t } = useTranslation(PROJECTS_NS);
  if (lastPage <= 1) return null;
  return (
    <nav aria-label={t('list.pagination.label')} className="flex items-center justify-center gap-3">
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        {t('list.pagination.previous')}
      </Button>
      <span aria-live="polite" className="text-sm text-muted">
        {t('list.pagination.page', { page, last: lastPage })}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={page >= lastPage}
        onClick={() => onPageChange(page + 1)}
      >
        {t('list.pagination.next')}
      </Button>
    </nav>
  );
}
