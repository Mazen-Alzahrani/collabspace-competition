import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib/cn';

const progressVariants = cva(
  'h-2 w-full appearance-none overflow-hidden rounded-full border-0 bg-border [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-border [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:rounded-full',
  {
    variants: {
      color: {
        primary:
          'text-primary [&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:bg-primary',
        orange:
          'text-accent-orange [&::-webkit-progress-value]:bg-accent-orange [&::-moz-progress-bar]:bg-accent-orange',
        success:
          'text-success [&::-webkit-progress-value]:bg-success [&::-moz-progress-bar]:bg-success',
        purple:
          'text-accent-purple [&::-webkit-progress-value]:bg-accent-purple [&::-moz-progress-bar]:bg-accent-purple',
        teal: 'text-accent-teal [&::-webkit-progress-value]:bg-accent-teal [&::-moz-progress-bar]:bg-accent-teal',
      },
    },
    defaultVariants: { color: 'primary' },
  },
);

export interface ProgressBarProps extends VariantProps<typeof progressVariants> {
  /** 0–100; out-of-range and non-finite values are clamped. */
  value: number;
  /** Accessible name, e.g. "Pending Tasks". */
  label: string;
  className?: string;
}

export function ProgressBar({ value, label, color, className }: ProgressBarProps) {
  const clamped = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
  return (
    <progress
      aria-label={label}
      max={100}
      value={clamped}
      className={cn(progressVariants({ color }), className)}
    />
  );
}
