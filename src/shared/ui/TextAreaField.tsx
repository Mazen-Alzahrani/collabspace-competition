import type { ComponentProps } from 'react';
import { useId } from 'react';
import { cn } from '@/shared/lib/cn';

export interface TextAreaFieldProps extends Omit<ComponentProps<'textarea'>, 'id'> {
  label: string;
  /** Already-translated error text. Sets aria-invalid and links it via aria-describedby. */
  error?: string | undefined;
}

export function TextAreaField({ label, error, className, rows = 4, ...props }: TextAreaFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          'rounded-xl border border-border bg-field px-4 py-3 text-sm placeholder:text-muted focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50',
          error && 'border-danger',
          className,
        )}
        {...props}
      />
      {error && (
        <p id={errorId} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
