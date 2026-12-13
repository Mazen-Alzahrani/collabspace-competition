import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { PROFILE_NS } from '../i18n';

const tab = 'block border-b-2 px-5 py-3 text-base whitespace-nowrap transition-colors';

/** Tasks and Files wait for GET /auth/profile/tasks and /files (shapes not seen yet), so they are inert for now. */
export function ProfileTabs() {
  const { t } = useTranslation(PROFILE_NS);

  return (
    <nav aria-label={t('tabs.label')} className="border-b border-border">
      <ul className="relative flex overflow-x-auto">
        <li>
          <Link
            to="/profile"
            activeOptions={{ exact: true }}
            className={cn(tab, 'border-transparent text-muted hover:text-foreground')}
            activeProps={{ className: cn(tab, 'border-primary text-primary') }}
          >
            {t('tabs.overview')}
          </Link>
        </li>
        {(['tasks', 'files'] as const).map((id) => (
          <li key={id}>
            <span
              aria-disabled="true"
              className={cn(tab, 'cursor-not-allowed border-transparent text-muted opacity-60')}
            >
              {t(`tabs.${id}`)}
              <span className="sr-only"> {t('tabs.comingSoon')}</span>
            </span>
          </li>
        ))}
      </ul>
    </nav>
  );
}
