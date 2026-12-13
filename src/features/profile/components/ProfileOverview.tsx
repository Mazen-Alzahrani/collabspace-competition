import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { CurrentUserData } from '@/features/auth';
import { formatAgo } from '@/shared/lib/dates';
import { PROFILE_NS } from '../i18n';

export function ProfileOverview({ data }: { data: CurrentUserData }) {
  const { t, i18n } = useTranslation(PROFILE_NS);
  const [now] = useState(() => new Date());
  const { about } = data.user;

  return (
    <div className="flex max-w-3xl flex-col gap-10">
      <section aria-labelledby="profile-about">
        <h2 id="profile-about" className="mb-3 text-2xl">
          {t('overview.about')}
        </h2>
        <p className={about ? 'whitespace-pre-line' : 'text-muted'}>
          {about ?? t('overview.noAbout')}
        </p>
      </section>
      <section aria-labelledby="profile-activity">
        <h2 id="profile-activity" className="mb-3 text-2xl">
          {t('overview.activity')}
        </h2>
        {data.recentActivities.length === 0 ? (
          <p className="text-muted">{t('overview.noActivity')}</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {data.recentActivities.map((activity) => (
              <li key={activity.id} className="flex items-baseline justify-between gap-4 py-3">
                <span>{activity.description}</span>
                <time dateTime={activity.createdAt} className="shrink-0 text-sm text-muted">
                  {formatAgo(activity.createdAt, now, i18n.language)}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
