export const MEETING_STATUSES = ['Scheduled', 'Completed', 'Cancelled'] as const;
export type MeetingStatus = (typeof MEETING_STATUSES)[number];

export function isMeetingStatus(value: string): value is MeetingStatus {
  return MEETING_STATUSES.some((status) => status === value);
}
