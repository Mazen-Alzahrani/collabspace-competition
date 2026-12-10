import { http } from '@/shared/api/http';
import type { DashboardPeriod } from '../model/periods';
import { dashboardSchema } from './dashboard.schemas';

export const dashboardApi = {
  get: (period: DashboardPeriod, signal?: AbortSignal) =>
    http.get('/dashboard', dashboardSchema, { query: { period }, ...(signal && { signal }) }),
};
