import { http } from '@/shared/api/http';
import {
  meetingAckSchema,
  meetingListSchema,
  meetingSchema,
  type Meeting,
} from './meetings.schemas';

/** The calendar loads at most this many pages (15 meetings each); a notice appears when there are more. */
export const MAX_MEETING_PAGES = 10;

export interface MeetingListData {
  meetings: Meeting[];
  truncated: boolean;
}

export interface CreateMeetingInput {
  title: string;
  projectId: number;
  /** yyyy-mm-dd */
  date: string;
  /** HH:mm */
  startTime: string;
  endTime: string;
  link: string;
  description: string;
}

export const meetingsApi = {
  /** GET /meetings documents no date filter, so every page is loaded (up to the cap) and the week is cut locally. */
  async listAll(signal?: AbortSignal): Promise<MeetingListData> {
    const options = (page: number) => ({ query: { page }, ...(signal && { signal }) });
    const first = await http.get('/meetings', meetingListSchema, options(1));
    const lastPage = Math.min(first.lastPage, MAX_MEETING_PAGES);
    const rest = await Promise.all(
      Array.from({ length: Math.max(0, lastPage - 1) }, (_, index) =>
        http.get('/meetings', meetingListSchema, options(index + 2)),
      ),
    );
    return {
      meetings: [...first.items, ...rest.flatMap((page) => page.items)],
      truncated: first.lastPage > MAX_MEETING_PAGES,
    };
  },
  get: (id: number, signal?: AbortSignal) =>
    http.get(`/meetings/${id}`, meetingSchema, { ...(signal && { signal }) }),
  create: (input: CreateMeetingInput) =>
    http.post('/meetings', meetingAckSchema, {
      body: {
        title: input.title,
        meeting_date: input.date,
        start_time: input.startTime,
        end_time: input.endTime,
        meeting_link: input.link,
        project_id: input.projectId,
        ...(input.description && { description: input.description }),
      },
    }),
};
