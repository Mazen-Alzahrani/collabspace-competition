/** Periods the API accepts for the chart (`custom` needs from/to and is not offered). */
export const DASHBOARD_PERIODS = ['year', '6_months', '3_months', '30_days', '7_days'] as const;
export type DashboardPeriod = (typeof DASHBOARD_PERIODS)[number];
