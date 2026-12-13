import { describe, expect, it } from 'vitest';
import { safeWebUrl } from './web-link';

describe('safeWebUrl', () => {
  it('accepts http and https addresses', () => {
    expect(safeWebUrl('https://meet.example.com/a')).toBe('https://meet.example.com/a');
    expect(safeWebUrl('http://example.com')).toBe('http://example.com/');
  });

  it.each(['javascript:alert(1)', 'data:text/html,hi', 'ftp://example.com', 'not a url', ''])(
    'rejects %j',
    (value) => {
      expect(safeWebUrl(value)).toBeNull();
    },
  );

  it('treats missing values as no link', () => {
    expect(safeWebUrl(null)).toBeNull();
    expect(safeWebUrl(undefined)).toBeNull();
  });
});
