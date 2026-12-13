import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { LogoutButton, useCurrentUser } from '@/features/auth';
import { Avatar } from '@/shared/ui';
import { SHELL_NS } from '../i18n';

export function UserChip() {
  const { t } = useTranslation(SHELL_NS);
  const { data, isPending, isError } = useCurrentUser();

  return (
    <div className="flex items-center gap-3">
      {isPending && (
        <div aria-hidden="true" className="h-10 w-40 animate-pulse rounded-full bg-field" />
      )}
      {isError && <p className="hidden text-sm text-muted sm:block">{t('user.loadError')}</p>}
      {data && (
        <Link
          to="/profile"
          className="flex items-center gap-3 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <div className="hidden text-end leading-tight sm:block">
            <p className="text-sm font-semibold">{data.user.name}</p>
            {data.user.jobTitle && (
              <p className="hidden text-xs text-muted 2xl:block">{data.user.jobTitle}</p>
            )}
          </div>
          <Avatar name={data.user.name} src={data.user.avatarUrl} />
        </Link>
      )}
      <LogoutButton />
    </div>
  );
}
