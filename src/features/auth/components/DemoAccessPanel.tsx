import { useTranslation } from 'react-i18next';
import { DEMO_ACCOUNTS, DEMO_PASSWORD, PRODUCTION_URL } from '@/shared/config/demo';
import { Button } from '@/shared/ui';
import { AUTH_NS } from '../i18n';

interface DemoAccessPanelProps {
  onFill: (email: string, password: string) => void;
}

/** Demo builds only: shows the sample accounts and explains why the demo uses sample data. */
export function DemoAccessPanel({ onFill }: DemoAccessPanelProps) {
  const { t } = useTranslation(AUTH_NS);
  return (
    <section
      aria-labelledby="demo-access-title"
      className="flex flex-col gap-3 rounded-xl border border-primary bg-primary-soft p-4 text-sm break-words"
    >
      <h2 id="demo-access-title" className="text-base font-semibold">
        {t('demo.title')}
      </h2>
      <p>{t('demo.intro')}</p>
      <p className="font-medium">{t('demo.adminNote')}</p>
      <ul className="flex min-w-0 flex-col gap-2">
        {DEMO_ACCOUNTS.map((account) => (
          <li
            key={account.id}
            className="flex min-w-0 items-center justify-between gap-3 rounded-lg bg-surface px-3 py-2"
          >
            <div className="min-w-0">
              <p className="font-medium">{t(`demo.roles.${account.id}`)}</p>
              <p className="text-xs break-all text-muted">{account.email}</p>
              <p className="text-xs text-muted">{t(`demo.accounts.${account.id}`)}</p>
            </div>
            <Button
              size="sm"
              variant="outline"
              aria-label={t('demo.fillAs', { role: t(`demo.roles.${account.id}`) })}
              onClick={() => onFill(account.email, DEMO_PASSWORD)}
            >
              {t('demo.fill')}
            </Button>
          </li>
        ))}
      </ul>
      <p>
        {t('demo.password')} <code className="font-mono font-semibold">{DEMO_PASSWORD}</code>
      </p>
      <p>{t('demo.signUp')}</p>
      <p className="text-xs text-muted">{t('demo.realApi')}</p>
      <a
        href={PRODUCTION_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm font-medium text-primary underline-offset-2 hover:underline"
      >
        {t('demo.productionLink')}
      </a>
    </section>
  );
}
