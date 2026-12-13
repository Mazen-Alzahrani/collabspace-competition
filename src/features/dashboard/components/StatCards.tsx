import { useTranslation } from 'react-i18next';
import { ProgressBar } from '@/shared/ui';
import type { DashboardData } from '../api/dashboard.schemas';
import { DASHBOARD_NS } from '../i18n';
import { DashboardCard } from './DashboardCard';

type Stats = DashboardData['taskStats'];

function CompletionRateCard({ rate }: { rate: number }) {
  const { t } = useTranslation(DASHBOARD_NS);
  const percent = Number.isFinite(rate) ? Math.min(100, Math.max(0, rate)) : 0;
  const arc = 'M10 60 A50 50 0 0 1 110 60';
  return (
    <DashboardCard title={t('stats.completionRate')}>
      <div className="flex items-center justify-between gap-4">
        <p className="text-4xl font-semibold">{Math.round(percent)}%</p>
        <svg viewBox="0 0 120 70" aria-hidden="true" className="w-28 shrink-0">
          <path d={arc} pathLength={100} fill="none" strokeWidth={10} className="stroke-border" />
          {percent > 0 && (
            <path
              d={arc}
              pathLength={100}
              fill="none"
              strokeWidth={10}
              strokeLinecap="round"
              strokeDasharray={`${percent} 100`}
              className="stroke-primary"
            />
          )}
        </svg>
      </div>
    </DashboardCard>
  );
}

export function StatCards({ stats }: { stats: Stats }) {
  const { t } = useTranslation(DASHBOARD_NS);
  const cards = [
    {
      id: 'pending',
      label: t('stats.pending'),
      value: stats.pending,
      percent: stats.pendingPercent,
      color: 'orange',
    },
    {
      id: 'inProgress',
      label: t('stats.inProgress'),
      value: stats.inProgress,
      percent: stats.inProgressPercent,
      color: 'primary',
    },
    {
      id: 'completed',
      label: t('stats.completed'),
      value: stats.completed,
      percent: stats.completedPercent,
      color: 'success',
    },
  ] as const;

  return (
    <>
      {cards.map((card) => (
        <DashboardCard key={card.id} title={card.label}>
          <p className="text-4xl font-semibold">{card.value}</p>
          <p className="text-end text-sm text-muted">
            {t('stats.ratio', { value: card.value, total: stats.total })}
          </p>
          <ProgressBar value={card.percent} label={card.label} color={card.color} />
        </DashboardCard>
      ))}
      <CompletionRateCard rate={stats.completionRate} />
    </>
  );
}
