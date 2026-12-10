import { z } from 'zod';

/** Messages are i18n keys in the `auth` namespace; the UI translates them. */
const email = z
  .string()
  .trim()
  .min(1, { error: 'validation.emailRequired' })
  .pipe(z.email({ error: 'validation.emailInvalid' }));

const newPassword = z.string().min(8, { error: 'validation.passwordMin' });

export const loginFormSchema = z.object({
  email,
  password: z.string().min(1, { error: 'validation.passwordRequired' }),
  remember: z.boolean(),
});
export type LoginFormValues = z.infer<typeof loginFormSchema>;

export const registerFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, { error: 'validation.nameRequired' })
      .max(255, { error: 'validation.nameMax' }),
    email,
    password: newPassword,
    passwordConfirmation: z.string(),
  })
  .refine((values) => values.password === values.passwordConfirmation, {
    path: ['passwordConfirmation'],
    error: 'validation.passwordMismatch',
  });
export type RegisterFormValues = z.infer<typeof registerFormSchema>;

export const forgotEmailFormSchema = z.object({ email });
export type ForgotEmailFormValues = z.infer<typeof forgotEmailFormSchema>;

export const otpFormSchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(/^\d{4,6}$/, { error: 'validation.otpInvalid' }),
});
export type OtpFormValues = z.infer<typeof otpFormSchema>;

export const newPasswordFormSchema = z
  .object({ password: newPassword, passwordConfirmation: z.string() })
  .refine((values) => values.password === values.passwordConfirmation, {
    path: ['passwordConfirmation'],
    error: 'validation.passwordMismatch',
  });
export type NewPasswordFormValues = z.infer<typeof newPasswordFormSchema>;

/** `?redirect=` after login: internal paths only (blocks open redirects like `//evil.com`). */
export const loginSearchSchema = z.object({
  redirect: z
    .string()
    .regex(/^\/(?![/\\])/)
    .optional()
    .catch(undefined),
  reset: z.boolean().optional().catch(undefined),
});
