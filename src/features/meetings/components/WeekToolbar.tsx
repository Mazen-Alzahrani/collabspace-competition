import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui';
import { MEETINGS_NS } from '../i18n';
import { formatWeekRange } from '../model/format';

interface WeekToolbarProps {
  /** First day of the shown week, yyyy-mm-dd. */
  start: string;
  isCurrentWeek: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
}

export function WeekToolbar({
  start,
  isCurrentWeek,
  onPrevious,
  onNext,
  onToday,
}: WeekToolbarProps) {
  const { t, i18n } = useTranslation(MEETINGS_NS);

  return (
    <nav aria-label={t('toolbar.label')} className="flex flex-wrap items-center gap-3">
      <Button variant="outline" size="sm" onClick={onPrevious}>
        {t('toolbar.previous')}
      </Button>
      <h2 aria-live="polite" className="min-w-36 text-center text-xl font-semibold">
        {formatWeekRange(start, i18n.language)}
      </h2>
      <Button variant="outline" size="sm" onClick={onNext}>
        {t('toolbar.next')}
      </Button>
      <Button variant="outline" size="sm" disabled={isCurrentWeek} onClick={onToday}>
        {t('toolbar.thisWeek')}
      </Button>
    </nav>
  );
}
