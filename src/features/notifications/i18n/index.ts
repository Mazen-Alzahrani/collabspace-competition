import { i18n } from '@/shared/i18n';
import { ar } from './ar';
import { en } from './en';

export const NOTIFICATIONS_NS = 'notifications';

i18n.addResourceBundle('en', NOTIFICATIONS_NS, en, true, true);
i18n.addResourceBundle('ar', NOTIFICATIONS_NS, ar, true, true);
