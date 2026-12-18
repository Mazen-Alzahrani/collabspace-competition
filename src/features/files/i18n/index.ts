import { i18n } from '@/shared/i18n';
import { ar } from './ar';
import { en } from './en';

export const FILES_NS = 'files';

i18n.addResourceBundle('en', FILES_NS, en, true, true);
i18n.addResourceBundle('ar', FILES_NS, ar, true, true);
