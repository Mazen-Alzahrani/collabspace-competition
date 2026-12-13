import { describe, expect, it } from 'vitest';
import { meetingSchema } from '../api/meetings.schemas';
import { meetingDto } from '../test-fixtures';
import { addDays, meetingsOn, startOfWeek, toDay, weekDays } from './week';

describe('week model', () => {
  it('formats a local date as yyyy-mm-dd', () => {
    expect(toDay(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('starts the week on Sunday', () => {
    expect(startOfWeek('2026-12-13')).toBe('2026-12-13'); // Sunday
    expect(startOfWeek('2026-12-17')).toBe('2026-12-13'); // Thursday
    expect(startOfWeek('2026-12-19')).toBe('2026-12-13'); // Saturday
    expect(startOfWeek('2026-12-20')).toBe('2026-12-20');
  });

  it('adds days across month and year ends', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('lists the seven days of a week', () => {
    expect(weekDays('2026-12-27')).toEqual([
      '2026-12-27',
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ]);
  });

  it('returns the meetings of one day, earliest first', () => {
    const meetings = [
      meetingDto(1, 'Late', '2026-12-13', '15:00', '16:00'),
      meetingDto(2, 'Other day', '2026-12-14', '08:00', '09:00'),
      meetingDto(3, 'Early', '2026-12-13', '08:00', '09:00'),
    ].map((dto) => meetingSchema.parse(dto));
    expect(meetingsOn(meetings, '2026-12-13').map((meeting) => meeting.title)).toEqual([
      'Early',
      'Late',
    ]);
  });
});
