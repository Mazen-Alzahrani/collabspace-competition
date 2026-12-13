import { useTranslation } from 'react-i18next';
import { SearchIcon } from '@/shared/ui';
import { SHELL_NS } from '../i18n';

/** Inert placeholder until global search (GET /search) is built. */
export function HeaderSearch() {
  const { t } = useTranslation(SHELL_NS);

  return (
    <label className="relative hidden max-w-64 min-w-32 flex-1 lg:block">
      <span className="sr-only">{t('search.label')}</span>
      <SearchIcon className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-foreground" />
      <input
        type="search"
        disabled
        placeholder={t('search.placeholder')}
        className="h-11 w-full rounded-full bg-field ps-12 pe-4 text-sm placeholder:text-foreground disabled:cursor-not-allowed"
      />
    </label>
  );
}
