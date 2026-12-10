import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { toAppError } from '@/shared/lib/app-error';
import { setServerErrors } from '@/shared/lib/form-errors';
import { Alert, Button, TextField } from '@/shared/ui';
import { useRegister } from '../api/auth.mutations';
import { useAuthFormText } from '../hooks/use-auth-form-text';
import { registerFormSchema, type RegisterFormValues } from '../schemas/auth-forms.schema';
import { AuthCardHeader } from './AuthCardHeader';

export function RegisterForm({ onSuccess }: { onSuccess: () => void }) {
  const { t, fieldError, rootError } = useAuthFormText();
  const registerUser = useRegister();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { name: '', email: '', password: '', passwordConfirmation: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await registerUser.mutateAsync(values);
      onSuccess();
    } catch (error) {
      setServerErrors(
        toAppError(error),
        setError,
        {
          name: 'name',
          email: 'email',
          password: 'password',
          password_confirmation: 'passwordConfirmation',
        },
        rootError,
      );
    }
  });

  return (
    <div className="flex flex-col gap-8">
      <AuthCardHeader title={t('register.title')} subtitle={t('register.subtitle')} />
      <form noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-5">
        {errors.root?.server && <Alert>{errors.root.server.message}</Alert>}
        <TextField
          label={t('fields.name')}
          autoComplete="name"
          placeholder={t('placeholders.name')}
          error={fieldError(errors.name)}
          {...register('name')}
        />
        <TextField
          label={t('fields.email')}
          type="email"
          autoComplete="email"
          placeholder={t('placeholders.email')}
          error={fieldError(errors.email)}
          {...register('email')}
        />
        <TextField
          label={t('fields.password')}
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
          {t('register.submit')}
        </Button>
      </form>
      <p className="text-center text-sm text-muted">
        {t('register.haveAccount')}{' '}
        <Link to="/login" className="font-medium text-primary hover:underline">
          {t('register.signIn')}
        </Link>
      </p>
    </div>
  );
}
