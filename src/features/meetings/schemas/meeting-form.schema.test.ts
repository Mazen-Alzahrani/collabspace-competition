import { describe, expect, it } from 'vitest';
import { meetingFormSchema } from './meeting-form.schema';

const valid = {
  title: ' Design review ',
  projectId: '1',
  date: '2026-12-14',
  startTime: '14:00',
  endTime: '15:00',
  link: 'https://meet.example.com/room',
  description: '',
};

const messages = (input: unknown) => {
  const result = meetingFormSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
};

describe('meetingFormSchema', () => {
  it('accepts a valid meeting and trims the title', () => {
    const result = meetingFormSchema.parse(valid);
    expect(result.title).toBe('Design review');
  });

  it('asks for every required field', () => {
    expect(
      messages({
        ...valid,
        title: ' ',
        projectId: '',
        date: '',
        startTime: '',
        endTime: '',
        link: '',
      }),
    ).toEqual(
      expect.arrayContaining([
        'validation.titleRequired',
        'validation.projectRequired',
        'validation.dateRequired',
        'validation.startRequired',
        'validation.endRequired',
        'validation.linkRequired',
      ]),
    );
  });

  it('rejects an end time that is not after the start time', () => {
    expect(messages({ ...valid, endTime: '14:00' })).toEqual(['validation.endBeforeStart']);
    expect(messages({ ...valid, endTime: '13:00' })).toEqual(['validation.endBeforeStart']);
  });

  it('only allows web links', () => {
    expect(messages({ ...valid, link: 'javascript:alert(1)' })).toEqual(['validation.linkInvalid']);
  });
});
