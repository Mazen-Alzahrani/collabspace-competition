import { describe, expect, it } from 'vitest';
import { profileFormSchema } from './profile-form.schema';

const valid = {
  name: ' Sara Ali ',
  email: 'sara@example.com',
  phone: '+20 (123) 456-9878',
  availableStatus: 'busy',
  jobTitle: 'Designer',
  yearsOfExperience: '6',
  currentProjectId: '1',
  about: '',
};

const messages = (input: unknown) => {
  const result = profileFormSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
};

describe('profileFormSchema', () => {
  it('accepts a full profile and trims the text', () => {
    expect(profileFormSchema.parse(valid).name).toBe('Sara Ali');
  });

  it('accepts everything optional left empty', () => {
    expect(
      messages({ ...valid, phone: '', jobTitle: '', yearsOfExperience: '', currentProjectId: '' }),
    ).toEqual([]);
  });

  it('asks for a name and an email', () => {
    expect(messages({ ...valid, name: ' ', email: '' })).toEqual(
      expect.arrayContaining(['validation.nameRequired', 'validation.emailRequired']),
    );
  });

  it('rejects a malformed email and a phone with letters', () => {
    expect(messages({ ...valid, email: 'not-an-email' })).toEqual(['validation.emailInvalid']);
    expect(messages({ ...valid, phone: '555-CALL' })).toEqual(['validation.phoneInvalid']);
  });

  it.each(['61', '-1', '1.5', 'six', '100'])('rejects %j years of experience', (years) => {
    expect(messages({ ...valid, yearsOfExperience: years })).toEqual(['validation.yearsInvalid']);
  });

  it('accepts the limits of the years range', () => {
    expect(messages({ ...valid, yearsOfExperience: '0' })).toEqual([]);
    expect(messages({ ...valid, yearsOfExperience: '60' })).toEqual([]);
  });

  it('limits the length of long texts and rejects an unknown status', () => {
    expect(messages({ ...valid, about: 'a'.repeat(2001) })).toEqual(['validation.aboutMax']);
    expect(messages({ ...valid, availableStatus: 'sleeping' })).toHaveLength(1);
  });
});
