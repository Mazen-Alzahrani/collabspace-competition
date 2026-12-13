import { i18n } from '@/shared/i18n';
import { ar } from './ar';
import { en } from './en';

export const AUTH_NS = 'auth';

i18n.addResourceBundle('en', AUTH_NS, en, true, true);
i18n.addResourceBundle('ar', AUTH_NS, ar, true, true);
