import { intlLocale } from '@/shared/lib/intl-locale';

/** "Apr 2022". Empty when the API sent no date. */
export function formatMonthYear(value: string | null, language: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(intlLocale(language), { month: 'short', year: 'numeric' }).format(
    date,
  );
}
