import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { HeaderSearch } from './HeaderSearch';
import { LanguageSwitcher } from './LanguageSwitcher';
import { NotificationsButton } from './NotificationsButton';
import { PrimaryNav } from './PrimaryNav';
import { UserChip } from './UserChip';

export function AppHeader() {
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-surface">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-8">
        <Link to="/" className="shrink-0 text-xl font-semibold">
          {t('appName')}
        </Link>
        <PrimaryNav />
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-3">
          <HeaderSearch />
          <LanguageSwitcher />
          <NotificationsButton />
          <UserChip />
        </div>
      </div>
    </header>
  );
}
