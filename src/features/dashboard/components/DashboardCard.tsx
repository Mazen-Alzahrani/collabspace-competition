import { useId, type ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

interface DashboardCardProps {
  title: string;
  /** Optional controls shown opposite the title (e.g. a filter). */
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function DashboardCard({ title, actions, className, children }: DashboardCardProps) {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-card border border-border bg-surface p-5 shadow-sm sm:p-6',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id={headingId} className="text-lg font-semibold">
          {title}
        </h2>
        {actions}
      </div>
      {children}
    </section>
  );
}

export function EmptyText({ children }: { children: ReactNode }) {
  return <p className="py-6 text-center text-sm text-muted">{children}</p>;
}
