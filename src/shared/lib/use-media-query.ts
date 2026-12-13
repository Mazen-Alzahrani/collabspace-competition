import { useSyncExternalStore } from 'react';

const supported = () => typeof window.matchMedia === 'function';

/**
 * Whether a CSS media query matches, kept up to date. `fallback` is used where the browser cannot
 * tell (jsdom), so tests render the desktop layout unless they stub `window.matchMedia`.
 */
export function useMediaQuery(query: string, fallback = false): boolean {
  return useSyncExternalStore(
    (onChange) => {
      if (!supported()) return () => undefined;
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    () => (supported() ? window.matchMedia(query).matches : fallback),
    () => fallback,
  );
}
