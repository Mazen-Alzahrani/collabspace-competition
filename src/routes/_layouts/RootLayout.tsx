import { Outlet } from '@tanstack/react-router';

export function RootLayout() {
  return (
    <main id="main" className="min-h-screen">
      <Outlet />
    </main>
  );
}
