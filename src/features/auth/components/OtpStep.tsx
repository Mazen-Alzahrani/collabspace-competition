import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toAppError } from '@/shared/lib/app-error';
import { setServerErrors } from '@/shared/lib/form-errors';
import { Alert, Button, TextField } from '@/shared/ui';
import { useForgotPassword, useVerifyResetOtp } from '../api/auth.mutations';
import { useAuthFormText } from '../hooks/use-auth-form-text';
import { otpFormSchema, type OtpFormValues } from '../schemas/auth-forms.schema';
import { AuthCardHeader } from './AuthCardHeader';

interface OtpStepProps {
  email: string;
  expiresInMinutes: number;
  onVerified: (otp: string) => void;
  onChangeEmail: () => void;
}

export function OtpStep({ email, expiresInMinutes, onVerified, onChangeEmail }: OtpStepProps) {
  const { t, fieldError, rootError } = useAuthFormText();
  const verifyOtp = useVerifyResetOtp();
  const resend = useForgotPassword();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<OtpFormValues>({
    resolver: zodResolver(otpFormSchema),
    defaultValues: { otp: '' },
  });

  const onSubmit = handleSubmit(async ({ otp }) => {
    try {
      await verifyOtp.mutateAsync({ email, otp });
      onVerified(otp);
    } catch (error) {
      setServerErrors(toAppError(error), setError, { otp: 'otp', email: 'otp' }, rootError);
    }
  });

  return (
    <div className="flex flex-col gap-8">
      <AuthCardHeader
        title={t('forgot.otp.title')}
        subtitle={t('forgot.otp.subtitle', { email, count: expiresInMinutes })}
      />
      {resend.isSuccess && <Alert variant="success">{t('forgot.otp.resent')}</Alert>}
      {resend.isError && <Alert>{rootError(toAppError(resend.error).kind)}</Alert>}
      <form noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-5">
        {errors.root?.server && <Alert>{errors.root.server.message}</Alert>}
        <TextField
          label={t('fields.otp')}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder={t('placeholders.otp')}
          error={fieldError(errors.otp)}
          {...register('otp')}
        />
        <Button type="submit" size="lg" loading={isSubmitting}>
          {t('forgot.otp.submit')}
        </Button>
      </form>
      <div className="flex items-center justify-between gap-4 text-sm">
        <Button variant="ghost" size="sm" onClick={onChangeEmail}>
          {t('forgot.otp.changeEmail')}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          loading={resend.isPending}
          onClick={() => resend.mutate(email)}
        >
          {t('forgot.otp.resend')}
        </Button>
      </div>
    </div>
  );
}
