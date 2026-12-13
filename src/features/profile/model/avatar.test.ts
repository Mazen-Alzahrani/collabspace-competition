import { describe, expect, it } from 'vitest';
import { avatarProblem, MAX_AVATAR_BYTES } from './avatar';

const file = (type: string, size = 10) => new File([new Uint8Array(size)], 'photo', { type });

describe('avatarProblem', () => {
  it.each(['image/png', 'image/jpeg', 'image/webp'])('accepts %s', (type) => {
    expect(avatarProblem(file(type))).toBeNull();
  });

  it.each(['image/gif', 'image/svg+xml', 'application/pdf', ''])('rejects %j', (type) => {
    expect(avatarProblem(file(type))).toBe('validation.avatarType');
  });

  it('rejects a file over the size limit, but not one exactly at it', () => {
    expect(avatarProblem(file('image/png', MAX_AVATAR_BYTES))).toBeNull();
    expect(avatarProblem(file('image/png', MAX_AVATAR_BYTES + 1))).toBe('validation.avatarSize');
  });
});
