import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AUTH_NS } from '../i18n';
import { ForgotEmailStep } from './ForgotEmailStep';
import { NewPasswordStep } from './NewPasswordStep';
import { OtpStep } from './OtpStep';

type Step =
  | { name: 'email'; email: string }
  | { name: 'otp'; email: string; expiresInMinutes: number }
  | { name: 'password'; email: string; otp: string };

/** Forgot password: email -> emailed code -> new password. `onComplete` runs after the reset succeeds. */
export function ForgotPasswordFlow({ onComplete }: { onComplete: () => void }) {
  const { t } = useTranslation(AUTH_NS);
  const [step, setStep] = useState<Step>({ name: 'email', email: '' });

  return (
    <div className="flex flex-col gap-6">
      {step.name === 'email' && (
        <ForgotEmailStep
          defaultEmail={step.email}
          onSent={(email, expiresInMinutes) => setStep({ name: 'otp', email, expiresInMinutes })}
        />
      )}
      {step.name === 'otp' && (
        <OtpStep
          email={step.email}
          expiresInMinutes={step.expiresInMinutes}
          onVerified={(otp) => setStep({ name: 'password', email: step.email, otp })}
          onChangeEmail={() => setStep({ name: 'email', email: step.email })}
        />
      )}
      {step.name === 'password' && (
        <NewPasswordStep email={step.email} otp={step.otp} onReset={onComplete} />
      )}
      <Link to="/login" className="text-center text-sm font-medium text-primary hover:underline">
        {t('forgot.backToLogin')}
      </Link>
    </div>
  );
}
