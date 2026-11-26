export type FieldErrors = Readonly<Record<string, readonly string[]>>;

/** Raw HTTP-level failure. Convert to AppError at one place (see shared/lib/app-error). */
export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: FieldErrors;

  constructor(status: number, message: string, fieldErrors: FieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}
