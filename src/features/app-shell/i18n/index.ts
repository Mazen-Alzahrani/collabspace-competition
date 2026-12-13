import { i18n } from '@/shared/i18n';
import { ar } from './ar';
import { en } from './en';

export const SHELL_NS = 'shell';

i18n.addResourceBundle('en', SHELL_NS, en, true, true);
i18n.addResourceBundle('ar', SHELL_NS, ar, true, true);
