import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { SHELL_NS } from '../i18n';
import { NAV_ITEMS } from '../model/nav-items';

const pill =
  'rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors xl:px-3 2xl:px-4';

export function PrimaryNav() {
  const { t } = useTranslation(SHELL_NS);

  return (
    <nav
      aria-label={t('nav.label')}
      className="order-last w-full min-w-0 rounded-full bg-field p-1 xl:order-none xl:w-auto"
    >
      {/* `relative` keeps the absolutely-positioned sr-only spans inside the scroll area; without it they widen the whole page. */}
      <ul className="relative flex items-center gap-1 overflow-x-auto">
        {NAV_ITEMS.map((item) => (
          <li key={item.id}>
            {item.to ? (
              <Link
                to={item.to}
                activeOptions={{ exact: item.exact ?? false }}
                className={cn(pill, 'block text-foreground hover:bg-primary-soft')}
                activeProps={{ className: 'bg-primary text-primary-foreground hover:bg-primary' }}
              >
                {t(`nav.${item.id}`)}
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className={cn(pill, 'block cursor-not-allowed text-muted')}
              >
                {t(`nav.${item.id}`)}
                <span className="sr-only"> {t('nav.comingSoon')}</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
