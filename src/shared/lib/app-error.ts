import { ApiError, type FieldErrors } from '@/shared/api/api-error';

export type AppErrorKind =
  'unauthenticated' | 'forbidden' | 'not-found' | 'validation' | 'network' | 'server' | 'unknown';

export class AppError extends Error {
  readonly kind: AppErrorKind;
  readonly fieldErrors: FieldErrors;

  constructor(kind: AppErrorKind, message: string, fieldErrors: FieldErrors = {}) {
    super(message);
    this.name = 'AppError';
    this.kind = kind;
    this.fieldErrors = fieldErrors;
  }
}

function kindFromStatus(status: number): AppErrorKind {
  if (status === 0) return 'network';
  if (status === 401) return 'unauthenticated';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'not-found';
  if (status === 422) return 'validation';
  if (status >= 500) return 'server';
  return 'unknown';
}

/** The only place where ApiError / unknown errors become AppError. UI messages come from `kind` via i18n. */
export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof ApiError) {
    return new AppError(kindFromStatus(error.status), error.message, error.fieldErrors);
  }
  return new AppError('unknown', error instanceof Error ? error.message : 'Unknown error');
}
