import type { FieldError } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { errorMessageKey } from '@/shared/i18n';
import type { AppErrorKind } from '@/shared/lib/app-error';
import { fieldErrorText } from '@/shared/lib/form-errors';
import { AUTH_NS } from '../i18n';

/** Translation helpers shared by the auth forms: field error text and generic (root) error text. */
export function useAuthFormText() {
  const { t } = useTranslation(AUTH_NS);
  return {
    t,
    fieldError: (error: FieldError | undefined) => fieldErrorText(error, (key) => t(key)),
    rootError: (kind: AppErrorKind) => t(errorMessageKey(kind), { ns: 'common' }),
  };
}
