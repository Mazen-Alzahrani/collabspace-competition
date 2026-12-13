import { Outlet } from '@tanstack/react-router';
import { AppShell } from '@/features/app-shell';

export function AppShellLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
