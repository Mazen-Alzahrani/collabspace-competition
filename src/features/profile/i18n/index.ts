import { i18n } from '@/shared/i18n';
import { ar } from './ar';
import { en } from './en';

export const PROFILE_NS = 'profile';

i18n.addResourceBundle('en', PROFILE_NS, en, true, true);
i18n.addResourceBundle('ar', PROFILE_NS, ar, true, true);
