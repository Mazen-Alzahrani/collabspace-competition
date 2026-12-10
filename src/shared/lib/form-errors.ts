import type { FieldError, FieldValues, Path, UseFormSetError } from 'react-hook-form';
import type { AppError, AppErrorKind } from './app-error';

/** Maps API field names (e.g. `password_confirmation`) to form field names. */
export type ServerFieldMap<T extends FieldValues> = Readonly<Partial<Record<string, Path<T>>>>;

/**
 * Puts server validation errors on the matching fields (type "server").
 * Anything that cannot be tied to a field becomes `root.server` with a message derived from the error kind.
 */
export function setServerErrors<T extends FieldValues>(
  error: AppError,
  setError: UseFormSetError<T>,
  fieldMap: ServerFieldMap<T>,
  rootMessage: (kind: AppErrorKind) => string,
): void {
  let applied = false;
  if (error.kind === 'validation') {
    for (const [apiField, messages] of Object.entries(error.fieldErrors)) {
      const field = fieldMap[apiField];
      const message = messages[0];
      if (field && message) {
        setError(field, { type: 'server', message });
        applied = true;
      }
    }
  }
  if (!applied) setError('root.server', { type: 'server', message: rootMessage(error.kind) });
}

/**
 * Text for a field error. Client (Zod) messages are i18n keys and get translated;
 * server messages are already human-readable and are shown as-is.
 */
export function fieldErrorText(
  error: FieldError | undefined,
  translate: (key: string) => string,
): string | undefined {
  if (!error?.message) return undefined;
  return error.type === 'server' ? error.message : translate(error.message);
}
