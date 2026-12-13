import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

const alertVariants = cva('rounded-xl border px-4 py-3 text-sm', {
  variants: {
    variant: {
      error: 'border-danger bg-priority-high-soft text-danger',
      success: 'border-success bg-priority-low-soft text-success',
    },
  },
  defaultVariants: { variant: 'error' },
});

export interface AlertProps extends ComponentProps<'div'>, VariantProps<typeof alertVariants> {}

/** Errors are announced immediately (role="alert"); success messages politely (role="status"). */
export function Alert({ variant, className, ...props }: AlertProps) {
  return (
    <div
      role={variant === 'success' ? 'status' : 'alert'}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}
