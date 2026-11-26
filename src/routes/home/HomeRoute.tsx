import { useTranslation } from 'react-i18next';

export function HomeRoute() {
  const { t } = useTranslation();
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center gap-3 px-6 py-24 text-center">
      <h1 className="text-3xl font-semibold">{t('home.title')}</h1>
      <p className="text-muted">{t('home.subtitle')}</p>
    </section>
  );
}
