import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useMediaQuery } from '@/shared/lib/use-media-query';
import { AccountMenu } from './AccountMenu';
import { HeaderSearch } from './HeaderSearch';
import { LanguageSwitcher } from './LanguageSwitcher';
import { NotificationsButton } from './NotificationsButton';
import { PrimaryNav } from './PrimaryNav';
import { UserChip } from './UserChip';

export function AppHeader() {
  const { t } = useTranslation();
  // Tailwind's `sm`. Below it the bell, name and sign-out fold into one avatar menu (the bar has no room).
  const roomy = useMediaQuery('(min-width: 40rem)', true);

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
          {roomy ? (
            <>
              <NotificationsButton />
              <UserChip />
            </>
          ) : (
            <AccountMenu />
          )}
        </div>
      </div>
    </header>
  );
}
