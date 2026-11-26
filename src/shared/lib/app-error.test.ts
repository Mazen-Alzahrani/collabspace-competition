import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api/api-error';
import { AppError, toAppError } from './app-error';

describe('toAppError', () => {
  it.each([
    [0, 'network'],
    [401, 'unauthenticated'],
    [403, 'forbidden'],
    [404, 'not-found'],
    [422, 'validation'],
    [500, 'server'],
    [418, 'unknown'],
  ] as const)('maps HTTP %i to kind "%s"', (status, kind) => {
    expect(toAppError(new ApiError(status, 'x')).kind).toBe(kind);
  });

  it('keeps field errors from validation failures', () => {
    const appError = toAppError(new ApiError(422, 'bad', { email: ['required'] }));
    expect(appError.fieldErrors).toEqual({ email: ['required'] });
  });

  it('returns the same AppError and wraps unknown values', () => {
    const original = new AppError('forbidden', 'nope');
    expect(toAppError(original)).toBe(original);
    expect(toAppError('boom').kind).toBe('unknown');
  });
});
