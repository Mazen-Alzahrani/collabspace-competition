import type { LinkProps } from '@tanstack/react-router';

interface NavItem {
  /** Also the i18n key under `nav.*`. */
  id: 'dashboard' | 'projects' | 'tasks' | 'chats' | 'meetings' | 'reports';
  /** Items without a route yet render as disabled; add `to` when the page ships. */
  to?: LinkProps['to'];
  /** `true` = active only on the exact path (needed for "/"). */
  exact?: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'dashboard', to: '/', exact: true },
  { id: 'projects', to: '/projects' },
  { id: 'tasks', to: '/tasks' },
  { id: 'chats' },
  { id: 'meetings', to: '/meetings' },
  { id: 'reports' },
];
