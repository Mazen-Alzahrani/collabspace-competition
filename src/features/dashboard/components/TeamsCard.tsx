import { useTranslation } from 'react-i18next';
import type { DashboardTeam } from '../api/dashboard.schemas';
import { DASHBOARD_NS } from '../i18n';
import { DashboardCard, EmptyText } from './DashboardCard';

export function TeamsCard({ teams }: { teams: readonly DashboardTeam[] }) {
  const { t } = useTranslation(DASHBOARD_NS);
  return (
    <DashboardCard title={t('teams.title')}>
      {teams.length === 0 ? (
        <EmptyText>{t('teams.empty')}</EmptyText>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {teams.map((team) => (
            <li key={team.id} className="py-3">
              <p className="truncate font-medium">{team.name}</p>
              <p className="text-sm text-muted">
                {t('teams.members', { count: team.membersCount })} •{' '}
                {t('teams.projects', { count: team.projectsCount })}
              </p>
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}
