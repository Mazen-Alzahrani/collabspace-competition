import { describe, expect, it } from 'vitest';
import { extensionOf, newestFirst } from './format';

describe('extensionOf', () => {
  it('upper-cases the extension', () => {
    expect(extensionOf('Design mockups.pdf')).toBe('PDF');
    expect(extensionOf('archive.tar.gz')).toBe('GZ');
  });

  it('returns null when there is no usable extension', () => {
    expect(extensionOf('README')).toBeNull();
    expect(extensionOf('.env')).toBeNull();
    expect(extensionOf('notes.')).toBeNull();
    expect(extensionOf('weird.extensionname')).toBeNull();
  });
});

describe('newestFirst', () => {
  it('sorts by date, newest first, undated last, without changing the input', () => {
    const input = [
      { id: 1, createdAt: '2026-12-01T10:00:00Z' },
      { id: 2, createdAt: null },
      { id: 3, createdAt: '2026-12-03T10:00:00Z' },
    ];
    expect(newestFirst(input).map((file) => file.id)).toEqual([3, 1, 2]);
    expect(input.map((file) => file.id)).toEqual([1, 2, 3]);
  });
});
