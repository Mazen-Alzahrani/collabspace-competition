import { i18n } from '@/shared/i18n';
import { ar } from './ar';
import { en } from './en';

export const TASKS_NS = 'tasks';

i18n.addResourceBundle('en', TASKS_NS, en, true, true);
i18n.addResourceBundle('ar', TASKS_NS, ar, true, true);
