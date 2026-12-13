import { ErrorFallback } from '@/shared/ui';

export function RouteErrorRoute({ reset }: { reset: () => void }) {
  return <ErrorFallback onRetry={reset} />;
}
