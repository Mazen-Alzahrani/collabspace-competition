import { z } from 'zod';
import { lenientItems } from '@/shared/lib/lenient-items';
import { safeWebUrl } from '../model/web-link';

const count = z.coerce.number();
const person = z.object({ id: z.number(), name: z.string(), avatar_url: z.string().nullish() });

/** "2026-12-12" or "2026-12-12T00:00:00.000000Z" → "2026-12-12". */
const day = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}/)
  .transform((value) => value.slice(0, 10));

/** "14:00:00" or "14:00" → "14:00". */
const time = z
  .string()
  .regex(/^\d{2}:\d{2}/)
  .transform((value) => value.slice(0, 5));

/**
 * Meeting item. Shape taken from the OpenAPI `MeetingResource` (not yet seen with real data: the
 * test account has no meetings), so items are parsed one by one. An unusable `meeting_link`
 * becomes "no link" instead of failing the meeting.
 */
export const meetingSchema = z
  .object({
    id: z.number(),
    title: z.string(),
    meeting_date: day,
    start_time: time,
    end_time: time,
    meeting_link: z.string().nullish(),
    description: z.string().nullish(),
    status: z.string().nullish(),
    project_id: z.number().nullish(),
    project: z.object({ id: z.number(), name: z.string() }).nullish(),
    participants_count: count.nullish(),
    participants: z.array(person).nullish(),
  })
  .transform((dto) => ({
    id: dto.id,
    title: dto.title,
    date: dto.meeting_date,
    startTime: dto.start_time,
    endTime: dto.end_time,
    link: safeWebUrl(dto.meeting_link),
    description: dto.description ?? null,
    status: dto.status ?? 'Scheduled',
    projectId: dto.project?.id ?? dto.project_id ?? null,
    projectName: dto.project?.name ?? null,
    participants: (dto.participants ?? []).map((participant) => ({
      id: participant.id,
      name: participant.name,
      avatarUrl: participant.avatar_url ?? null,
    })),
    participantsCount: dto.participants_count ?? dto.participants?.length ?? 0,
  }));
export type Meeting = z.output<typeof meetingSchema>;

/**
 * `GET /meetings` documents neither its filters nor its response (`data` is untyped), so both a plain
 * array and Laravel's paginated `{ data, meta }` are accepted.
 */
export const meetingListSchema = z.union([
  lenientItems(meetingSchema).transform((items) => ({ items, lastPage: 1 })),
  z
    .object({
      data: lenientItems(meetingSchema),
      meta: z.object({ last_page: z.number() }).optional(),
    })
    .transform((dto) => ({ items: dto.data, lastPage: dto.meta?.last_page ?? 1 })),
]);

/** For create we only need to know the call worked; the response shape is unverified. */
export const meetingAckSchema = z.object({ id: z.number() });
