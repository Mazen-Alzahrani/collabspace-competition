import { useTranslation } from 'react-i18next';
import { LANGUAGE_NAMES, type Language } from '@/shared/i18n';
import { Button } from '@/shared/ui';

const SHORT_NAMES: Record<Language, string> = { en: 'EN', ar: 'ع' };

/** Switches between the two UI languages. Shows the other language's own name, in that language. */
export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const current: Language = i18n.language === 'ar' ? 'ar' : 'en';
  const next: Language = current === 'ar' ? 'en' : 'ar';

  return (
    <Button
      variant="outline"
      size="sm"
      // A short code on phones, the full name from `sm` up. The accessible name is always the full name.
      className="max-sm:size-11 max-sm:px-0"
      onClick={() => void i18n.changeLanguage(next)}
    >
      <span lang={next} className="sr-only">
        {LANGUAGE_NAMES[next]}
      </span>
      <span lang={next} aria-hidden="true" className="sm:hidden">
        {SHORT_NAMES[next]}
      </span>
      <span lang={next} aria-hidden="true" className="max-sm:hidden">
        {LANGUAGE_NAMES[next]}
      </span>
    </Button>
  );
}
