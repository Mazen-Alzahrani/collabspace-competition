import type { ComponentProps } from 'react';
import { useId } from 'react';
import { cn } from '@/shared/lib/cn';

export interface SelectFieldProps extends Omit<ComponentProps<'select'>, 'id'> {
  label: string;
  /** Keeps the label for assistive tech only (e.g. toolbar filters). */
  hideLabel?: boolean;
  error?: string | undefined;
}

export function SelectField({
  label,
  hideLabel = false,
  error,
  className,
  children,
  ...props
}: SelectFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={cn('text-sm font-medium', hideLabel && 'sr-only')}>
        {label}
      </label>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          'h-12 rounded-xl border border-border bg-field px-3 text-sm focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary disabled:opacity-50',
          error && 'border-danger',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={errorId} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
