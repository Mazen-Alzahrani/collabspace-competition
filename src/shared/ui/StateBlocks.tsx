import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { errorMessageKey } from '@/shared/i18n';
import { toAppError } from '@/shared/lib/app-error';
import { Alert } from './Alert';
import { Button } from './Button';

export function LoadingBlock({ label }: { label: string }) {
  return (
    <output className="block rounded-card border border-border bg-surface p-10 text-center text-sm text-muted">
      {label}
    </output>
  );
}

interface LoadErrorProps {
  title: string;
  error: unknown;
  onRetry: () => void;
  children?: ReactNode;
}

export function LoadError({ title, error, onRetry, children }: LoadErrorProps) {
  const { t: tc } = useTranslation();
  return (
    <Alert className="mx-auto flex max-w-xl flex-col items-start gap-3">
      <p>{title}</p>
      <p className="text-muted">{tc(errorMessageKey(toAppError(error).kind))}</p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onRetry}>
          {tc('actions.retry')}
        </Button>
        {children}
      </div>
    </Alert>
  );
}
