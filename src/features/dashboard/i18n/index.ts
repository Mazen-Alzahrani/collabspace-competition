import { i18n } from '@/shared/i18n';
import { ar } from './ar';
import { en } from './en';

export const DASHBOARD_NS = 'dashboard';

i18n.addResourceBundle('en', DASHBOARD_NS, en, true, true);
i18n.addResourceBundle('ar', DASHBOARD_NS, ar, true, true);
