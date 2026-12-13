import { i18n } from '@/shared/i18n';
import { ar } from './ar';
import { en } from './en';

export const PROJECTS_NS = 'projects';

i18n.addResourceBundle('en', PROJECTS_NS, en, true, true);
i18n.addResourceBundle('ar', PROJECTS_NS, ar, true, true);
