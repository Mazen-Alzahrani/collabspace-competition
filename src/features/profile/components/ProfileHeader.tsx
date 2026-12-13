import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { CurrentUserData } from '@/features/auth';
import { intlLocale } from '@/shared/lib/intl-locale';
import { Avatar, BriefcaseIcon, CalendarIcon, ClockIcon, GearIcon } from '@/shared/ui';
import { PROFILE_NS } from '../i18n';
import { formatMonthYear } from '../model/format';

function Stat({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: string;
  icon: ReactNode;
  tone: string;
}) {
  return (
    <div className="relative rounded-2xl bg-surface p-4 shadow-sm">
      <dt className="pe-14 text-sm">{label}</dt>
      <dd className="mt-4 text-3xl font-semibold">{value}</dd>
      <span
        aria-hidden="true"
        className={`absolute end-4 top-4 inline-flex size-12 items-center justify-center rounded-full ${tone}`}
      >
        {icon}
      </span>
    </div>
  );
}

export function ProfileHeader({ data }: { data: CurrentUserData }) {
  const { t, i18n } = useTranslation(PROFILE_NS);
  const { user, stats } = data;
  const joined = formatMonthYear(user.joinedAt, i18n.language);
  const numbers = new Intl.NumberFormat(intlLocale(i18n.language), { maximumFractionDigits: 1 });

  return (
    <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-4 sm:gap-6">
        <div className="relative shrink-0">
          <Avatar name={user.name} src={user.avatarUrl} size="lg" />
          <Link
            to="/profile/edit"
            aria-label={t('header.edit')}
            className="absolute -end-1 -bottom-1 inline-flex size-9 items-center justify-center rounded-full bg-primary-soft text-primary ring-2 ring-background hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <GearIcon />
          </Link>
        </div>
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold break-words">{user.name}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-lg text-muted">
            <span>{user.jobTitle ?? t('header.noJobTitle')}</span>
            {joined && (
              <span className="inline-flex items-center gap-2">
                <CalendarIcon />
                {t('header.joined', { date: joined })}
              </span>
            )}
          </p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-4 lg:w-[34rem]">
        <Stat
          label={t('stats.completedTasks')}
          value={numbers.format(stats.completedTasks)}
          icon={<BriefcaseIcon width={24} height={24} />}
          tone="bg-primary-soft text-primary"
        />
        <Stat
          label={t('stats.hoursWorked')}
          value={numbers.format(stats.hoursWorked)}
          icon={<ClockIcon width={24} height={24} />}
          tone="bg-accent-purple/10 text-accent-purple"
        />
      </dl>
    </header>
  );
}
