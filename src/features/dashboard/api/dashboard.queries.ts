import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import type { DashboardPeriod } from '../model/periods';
import { dashboardApi } from './dashboard.api';

const dashboardKeys = {
  all: ['dashboard'] as const,
  period: (period: DashboardPeriod) => [...dashboardKeys.all, period] as const,
};

export const dashboardQueryOptions = (period: DashboardPeriod = 'year') =>
  queryOptions({
    queryKey: dashboardKeys.period(period),
    queryFn: ({ signal }) => dashboardApi.get(period, signal),
    // Switching the chart period keeps the cards on screen instead of flashing a loader.
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
