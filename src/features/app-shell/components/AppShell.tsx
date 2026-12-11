import { useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useFocusOnNavigation } from '../hooks/use-focus-on-navigation';
import { SHELL_NS } from '../i18n';
import { AppHeader } from './AppHeader';
import { DemoBanner } from './DemoBanner';

/** Signed-in frame: skip link, top bar and the main landmark that receives focus on navigation. */
export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation(SHELL_NS);
  const mainRef = useRef<HTMLElement>(null);
  useFocusOnNavigation(mainRef);

  return (
    <>
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-20 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {t('skipToContent')}
      </a>
      {__MOCK__ && <DemoBanner />}
      <AppHeader />
      <main
        id="main"
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto w-full max-w-[1600px] px-4 py-8 outline-none sm:px-8"
      >
        {children}
      </main>
    </>
  );
}
