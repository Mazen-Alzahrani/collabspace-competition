import { Link } from '@tanstack/react-router';
import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LogoutButton, useCurrentUser } from '@/features/auth';
import { Avatar, BellIcon, UserIcon } from '@/shared/ui';
import { SHELL_NS } from '../i18n';

/**
 * Phone version of the account area: one avatar button that opens the name, notifications and sign-out.
 * A disclosure (button + panel), not an ARIA menu: it needs no arrow-key handling and works the same
 * with touch, keyboard and screen readers. Closes on Escape, on a tap outside and when focus leaves.
 */
export function AccountMenu() {
  const { t } = useTranslation(SHELL_NS);
  const { data, isError } = useCurrentUser();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const isOutside = (target: EventTarget | null) =>
      target instanceof Node && !root.current?.contains(target);
    const onPointerDown = (event: PointerEvent) => {
      if (isOutside(event.target)) setOpen(false);
    };
    const onFocusIn = (event: FocusEvent) => {
      if (isOutside(event.target)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-label={t('account.menu')}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex size-11 items-center justify-center rounded-full hover:bg-field focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {data ? (
          <Avatar name={data.user.name} src={data.user.avatarUrl} />
        ) : (
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary-soft text-primary">
            <UserIcon />
          </span>
        )}
      </button>
      {open && (
        <div
          id={panelId}
          className="absolute end-0 top-full z-20 mt-2 flex w-64 max-w-[calc(100vw-2rem)] flex-col gap-1 rounded-card border border-border bg-surface p-2 shadow-lg"
        >
          {data && (
            <div className="px-3 py-2 leading-tight">
              <p className="text-sm font-semibold">{data.user.name}</p>
              {data.user.jobTitle && <p className="text-xs text-muted">{data.user.jobTitle}</p>}
            </div>
          )}
          {isError && <p className="px-3 py-2 text-sm text-muted">{t('user.loadError')}</p>}
          <Link
            to="/profile"
            onClick={() => setOpen(false)}
            className="flex h-11 items-center gap-3 rounded-full px-3 text-sm hover:bg-field focus-visible:outline-2 focus-visible:outline-primary"
          >
            <UserIcon />
            {t('account.profile')}
          </Link>
          {/* Inert until notifications (GET /notifications) are built, like the bell on larger screens. */}
          <button
            type="button"
            disabled
            className="flex h-11 items-center gap-3 rounded-full px-3 text-start text-sm disabled:cursor-not-allowed disabled:opacity-60"
          >
            <BellIcon />
            {t('notifications.label')}
            <span className="sr-only"> {t('nav.comingSoon')}</span>
          </button>
          <LogoutButton className="w-full" />
        </div>
      )}
    </div>
  );
}
