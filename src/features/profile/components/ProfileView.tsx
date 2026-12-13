import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '@/features/auth';
import { LoadError, LoadingBlock } from '@/shared/ui';
import { PROFILE_NS } from '../i18n';
import { ProfileHeader } from './ProfileHeader';
import { ProfileOverview } from './ProfileOverview';
import { ProfileTabs } from './ProfileTabs';

export function ProfileView() {
  const { t } = useTranslation(PROFILE_NS);
  const { t: tc } = useTranslation();
  const { data, isPending, isError, error, refetch } = useCurrentUser();

  if (isPending) return <LoadingBlock label={tc('loading')} />;
  if (isError) {
    return <LoadError title={t('loadError')} error={error} onRetry={() => void refetch()} />;
  }

  return (
    <div className="relative flex flex-col gap-8">
      <title>{`${t('title')} · ${tc('appName')}`}</title>
      <ProfileHeader data={data} />
      <ProfileTabs />
      <ProfileOverview data={data} />
    </div>
  );
}
