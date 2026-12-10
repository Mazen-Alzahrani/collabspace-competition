import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toAppError } from '@/shared/lib/app-error';
import { setServerErrors } from '@/shared/lib/form-errors';
import { Alert, Button, TextField } from '@/shared/ui';
import { useResetPassword } from '../api/auth.mutations';
import { useAuthFormText } from '../hooks/use-auth-form-text';
import { newPasswordFormSchema, type NewPasswordFormValues } from '../schemas/auth-forms.schema';
import { AuthCardHeader } from './AuthCardHeader';

interface NewPasswordStepProps {
  email: string;
  otp: string;
  onReset: () => void;
}

export function NewPasswordStep({ email, otp, onReset }: NewPasswordStepProps) {
  const { t, fieldError, rootError } = useAuthFormText();
  const resetPassword = useResetPassword();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<NewPasswordFormValues>({
    resolver: zodResolver(newPasswordFormSchema),
    defaultValues: { password: '', passwordConfirmation: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await resetPassword.mutateAsync({ email, otp, ...values });
      onReset();
    } catch (error) {
      // An expired/invalid code has no field here, so it falls through to the root message.
      setServerErrors(
        toAppError(error),
        setError,
        { password: 'password', password_confirmation: 'passwordConfirmation' },
        rootError,
      );
    }
  });

  return (
    <div className="flex flex-col gap-8">
      <AuthCardHeader title={t('forgot.password.title')} subtitle={t('forgot.password.subtitle')} />
      <form noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-5">
        {errors.root?.server && <Alert>{errors.root.server.message}</Alert>}
        <TextField
          label={t('fields.newPassword')}
          type="password"
          autoComplete="new-password"
          hint={t('hints.passwordMin')}
          error={fieldError(errors.password)}
          {...register('password')}
        />
        <TextField
          label={t('fields.passwordConfirmation')}
          type="password"
          autoComplete="new-password"
          error={fieldError(errors.passwordConfirmation)}
          {...register('passwordConfirmation')}
        />
        <Button type="submit" size="lg" loading={isSubmitting}>
          {t('forgot.password.submit')}
        </Button>
      </form>
    </div>
  );
}
