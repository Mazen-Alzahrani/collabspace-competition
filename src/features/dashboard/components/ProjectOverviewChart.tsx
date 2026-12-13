import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import type { ChartPoint } from '../api/dashboard.schemas';
import { DASHBOARD_NS } from '../i18n';
import { niceScale, seriesPath, shortLabel } from '../model/chart-scale';
import { DASHBOARD_PERIODS, type DashboardPeriod } from '../model/periods';
import { DashboardCard, EmptyText } from './DashboardCard';

interface ProjectOverviewChartProps {
  period: DashboardPeriod;
  onPeriodChange: (period: DashboardPeriod) => void;
  points: readonly ChartPoint[];
  isRefreshing: boolean;
}

export function ProjectOverviewChart({
  period,
  onPeriodChange,
  points,
  isRefreshing,
}: ProjectOverviewChartProps) {
  const { t } = useTranslation(DASHBOARD_NS);
  const hasData = points.some((point) => point.created > 0 || point.completed > 0);
  const scale = niceScale(
    Math.max(0, ...points.flatMap((point) => [point.created, point.completed])),
  );
  const created = seriesPath(
    points.map((point) => point.created),
    scale.max,
  );
  const completed = seriesPath(
    points.map((point) => point.completed),
    scale.max,
  );
  const labelStep = points.length > 12 ? Math.ceil(points.length / 8) : 1;

  return (
    <DashboardCard
      title={t('chart.title')}
      className="md:col-span-2"
      actions={
        <select
          aria-label={t('chart.period')}
          value={period}
          onChange={(event) => {
            const next = DASHBOARD_PERIODS.find((option) => option === event.target.value);
            if (next) onPeriodChange(next);
          }}
          className="h-10 rounded-full border border-border-strong bg-surface ps-4 pe-8 text-sm"
        >
          {DASHBOARD_PERIODS.map((option) => (
            <option key={option} value={option}>
              {t(`chart.periods.${option}`)}
            </option>
          ))}
        </select>
      }
    >
      {hasData ? (
        <div aria-busy={isRefreshing} className={cn('relative', isRefreshing && 'opacity-60')}>
          <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="size-3 rounded-full bg-primary" />
              {t('chart.created')}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="size-3 rounded-full bg-success" />
              {t('chart.completed')}
            </li>
          </ul>
          {/* The time axis runs left to right in every language, so the axis labels line up with the drawn lines. */}
          <div aria-hidden="true" dir="ltr" className="flex gap-3">
            <div className="flex h-56 flex-col-reverse justify-between text-xs text-muted">
              {scale.ticks.map((tick) => (
                <span key={tick}>{tick}</span>
              ))}
            </div>
            <div className="min-w-0 flex-1">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-56 w-full">
                {scale.ticks.map((tick) => {
                  const y = 100 - (tick / scale.max) * 100;
                  return (
                    <line
                      key={tick}
                      x1={0}
                      x2={100}
                      y1={y}
                      y2={y}
                      strokeWidth={1}
                      vectorEffect="non-scaling-stroke"
                      className="stroke-border"
                    />
                  );
                })}
                <path d={created.area} className="fill-primary/10" />
                <path d={completed.area} className="fill-success/10" />
                <path
                  d={created.line}
                  fill="none"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  className="stroke-primary"
                />
                <path
                  d={completed.line}
                  fill="none"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  className="stroke-success"
                />
              </svg>
              <div
                className="mt-2 grid"
                style={{ gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))` }}
              >
                {points.map((point, index) => (
                  <span
                    key={point.label}
                    className="truncate text-center text-[10px] text-muted sm:text-xs"
                  >
                    {index % labelStep === 0 ? shortLabel(point.label) : ''}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="sr-only">
            <table>
              <caption>{t('chart.tableCaption')}</caption>
              <thead>
                <tr>
                  <th scope="col">{t('chart.period')}</th>
                  <th scope="col">{t('chart.created')}</th>
                  <th scope="col">{t('chart.completed')}</th>
                </tr>
              </thead>
              <tbody>
                {points.map((point) => (
                  <tr key={point.label}>
                    <th scope="row">{point.label}</th>
                    <td>{point.created}</td>
                    <td>{point.completed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyText>{t('chart.empty')}</EmptyText>
      )}
    </DashboardCard>
  );
}
