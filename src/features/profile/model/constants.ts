/** UserResource.available_status (OpenAPI enum). */
export const AVAILABILITIES = ['available', 'busy', 'away', 'offline'] as const;
export type Availability = (typeof AVAILABILITIES)[number];

export const isAvailability = (value: string): value is Availability =>
  AVAILABILITIES.some((known) => known === value);
