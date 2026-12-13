import { describe, expect, it } from 'vitest';
import { meetingDto } from '../test-fixtures';
import { meetingListSchema, meetingSchema } from './meetings.schemas';

describe('meeting schemas', () => {
  it('maps a meeting to the domain shape, trimming seconds', () => {
    expect(
      meetingSchema.parse(meetingDto(1, 'Standup', '2026-12-13', '09:30:00', '09:45:00')),
    ).toEqual({
      id: 1,
      title: 'Standup',
      date: '2026-12-13',
      startTime: '09:30',
      endTime: '09:45',
      link: 'https://meet.example.com/room',
      description: 'Agenda for the meeting',
      status: 'Scheduled',
      projectId: 1,
      projectName: 'Alpha',
      participants: [
        { id: 7, name: 'Sara Ali', avatarUrl: null },
        { id: 8, name: 'Ali Hassan', avatarUrl: null },
      ],
      participantsCount: 2,
    });
  });

  it('accepts an ISO date-time and a string participant count', () => {
    const meeting = meetingSchema.parse(
      meetingDto(1, 'A', '2026-12-13T00:00:00.000000Z', '09:30', '10:00', {
        participants_count: '5',
      }),
    );
    expect(meeting.date).toBe('2026-12-13');
    expect(meeting.participantsCount).toBe(5);
  });

  it('drops an unsafe link instead of failing the meeting', () => {
    const meeting = meetingSchema.parse(
      meetingDto(1, 'A', '2026-12-13', '09:30', '10:00', { meeting_link: 'javascript:alert(1)' }),
    );
    expect(meeting.link).toBeNull();
  });

  it('copes with missing optional fields', () => {
    const meeting = meetingSchema.parse({
      id: 3,
      title: 'Bare',
      meeting_date: '2026-12-13',
      start_time: '09:30',
      end_time: '10:00',
    });
    expect(meeting).toMatchObject({
      link: null,
      description: null,
      status: 'Scheduled',
      projectName: null,
      participants: [],
      participantsCount: 0,
    });
  });

  it('reads a plain array and a paginated list, skipping unreadable items', () => {
    const good = meetingDto(1, 'A', '2026-12-13', '09:30', '10:00');
    const bad = { id: 'x' };
    expect(meetingListSchema.parse([good, bad])).toMatchObject({ lastPage: 1 });
    expect(meetingListSchema.parse([good, bad]).items).toHaveLength(1);
    const paged = meetingListSchema.parse({ data: [good], meta: { last_page: 3 } });
    expect(paged).toMatchObject({ lastPage: 3 });
    expect(paged.items).toHaveLength(1);
  });
});
