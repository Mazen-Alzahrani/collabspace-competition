import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@tanstack/react-router';
import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { toAppError } from '@/shared/lib/app-error';
import { setServerErrors } from '@/shared/lib/form-errors';
import { Alert, Button, TextField } from '@/shared/ui';
import { useLogin } from '../api/auth.mutations';
import { useAuthFormText } from '../hooks/use-auth-form-text';
import { loginFormSchema, type LoginFormValues } from '../schemas/auth-forms.schema';
import { AuthCardHeader } from './AuthCardHeader';
import { DemoAccessPanel } from './DemoAccessPanel';

interface LoginFormProps {
  onSuccess: () => void;
  showResetNotice?: boolean;
}

export function LoginForm({ onSuccess, showResetNotice = false }: LoginFormProps) {
  const { t, fieldError, rootError } = useAuthFormText();
  const login = useLogin();
  const submitRef = useRef<HTMLButtonElement>(null);
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '', remember: false },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await login.mutateAsync(values);
      onSuccess();
    } catch (error) {
      setServerErrors(
        toAppError(error),
        setError,
        { email: 'email', password: 'password' },
        rootError,
      );
    }
  });

  return (
    <div className="flex flex-col gap-8">
      <AuthCardHeader title={t('login.title')} subtitle={t('login.subtitle')} />
      {showResetNotice && <Alert variant="success">{t('login.resetSuccess')}</Alert>}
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
        <TextField
          label={t('fields.password')}
          type="password"
          autoComplete="current-password"
          placeholder={t('placeholders.password')}
          error={fieldError(errors.password)}
          {...register('password')}
        />
        <div className="flex items-center justify-between gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="size-4 accent-primary" {...register('remember')} />
            {t('fields.remember')}
          </label>
          <Link to="/forgot-password" className="text-sm font-medium text-primary hover:underline">
            {t('login.forgotPassword')}
          </Link>
        </div>
        <Button ref={submitRef} type="submit" size="lg" loading={isSubmitting}>
          {t('login.submit')}
        </Button>
      </form>
      {__MOCK__ && (
        <DemoAccessPanel
          onFill={(email, password) => {
            setValue('email', email, { shouldValidate: true });
            setValue('password', password, { shouldValidate: true });
            // The demo panel sits below the fold and the button above it: bring it into view, ready for Enter.
            const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
            submitRef.current?.focus({ preventScroll: true });
          }}
        />
      )}
      <p className="text-center text-sm text-muted">
        {t('login.noAccount')}{' '}
        <Link to="/register" className="font-medium text-primary hover:underline">
          {t('login.createAccount')}
        </Link>
      </p>
    </div>
  );
}
