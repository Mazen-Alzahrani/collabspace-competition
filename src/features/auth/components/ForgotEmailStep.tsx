import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toAppError } from '@/shared/lib/app-error';
import { setServerErrors } from '@/shared/lib/form-errors';
import { Alert, Button, TextField } from '@/shared/ui';
import { useForgotPassword } from '../api/auth.mutations';
import { useAuthFormText } from '../hooks/use-auth-form-text';
import { forgotEmailFormSchema, type ForgotEmailFormValues } from '../schemas/auth-forms.schema';
import { AuthCardHeader } from './AuthCardHeader';

interface ForgotEmailStepProps {
  defaultEmail: string;
  onSent: (email: string, expiresInMinutes: number) => void;
}

export function ForgotEmailStep({ defaultEmail, onSent }: ForgotEmailStepProps) {
  const { t, fieldError, rootError } = useAuthFormText();
  const forgotPassword = useForgotPassword();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotEmailFormValues>({
    resolver: zodResolver(forgotEmailFormSchema),
    defaultValues: { email: defaultEmail },
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      const { expiresInMinutes } = await forgotPassword.mutateAsync(email);
      onSent(email, expiresInMinutes);
    } catch (error) {
      setServerErrors(toAppError(error), setError, { email: 'email' }, rootError);
    }
  });

  return (
    <div className="flex flex-col gap-8">
      <AuthCardHeader title={t('forgot.email.title')} subtitle={t('forgot.email.subtitle')} />
      <form noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-5">
        {errors.root?.server && <Alert>{errors.root.server.message}</Alert>}
        <TextField
          label={t('fields.email')}
          type="email"
          autoComplete="email"
          placeholder={t('placeholders.email')}
          error={fieldError(errors.email)}
          {...register('email')}
        />
        <Button type="submit" size="lg" loading={isSubmitting}>
          {t('forgot.email.submit')}
        </Button>
      </form>
    </div>
  );
}
