import { useTranslation } from 'react-i18next';

export function RoutePending() {
  const { t } = useTranslation();
  return <output className="block p-10 text-center text-muted">{t('loading')}</output>;
}
