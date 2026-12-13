import { Outlet } from '@tanstack/react-router';

/** Each layout (auth card, app shell) owns its own <main> landmark. */
export function RootLayout() {
  return <Outlet />;
}
