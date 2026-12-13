import { i18n } from '@/shared/i18n';
import { ar } from './ar';
import { en } from './en';

export const MEETINGS_NS = 'meetings';

i18n.addResourceBundle('en', MEETINGS_NS, en, true, true);
i18n.addResourceBundle('ar', MEETINGS_NS, ar, true, true);
