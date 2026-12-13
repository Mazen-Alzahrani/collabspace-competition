/**
 * Locale tag to hand to Intl for a UI language. Arabic uses the Gregorian calendar and Latin digits
 * on purpose: the API sends Gregorian dates and the rest of the UI shows Latin digits, so mixing
 * Hijri dates or Arabic-Indic digits in would make the same date read two ways.
 */
export function intlLocale(language: string): string {
  return language.startsWith('ar') ? 'ar-SA-u-ca-gregory-nu-latn' : language;
}
