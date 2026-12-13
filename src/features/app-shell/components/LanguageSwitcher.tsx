import { useTranslation } from 'react-i18next';
import { LANGUAGE_NAMES, type Language } from '@/shared/i18n';
import { Button } from '@/shared/ui';

/** Switches between the two UI languages. Shows the other language's own name, in that language. */
export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const current: Language = i18n.language === 'ar' ? 'ar' : 'en';
  const next: Language = current === 'ar' ? 'en' : 'ar';

  return (
    <Button variant="outline" size="sm" onClick={() => void i18n.changeLanguage(next)}>
      <span lang={next}>{LANGUAGE_NAMES[next]}</span>
    </Button>
  );
}
