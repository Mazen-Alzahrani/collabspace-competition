import { http } from '@/shared/api/http';
import {
  authTokenSchema,
  currentUserSchema,
  emptyDataSchema,
  forgotPasswordSchema,
} from './auth.schemas';

export interface LoginInput {
  email: string;
  password: string;
  remember: boolean;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
}

export interface ResetPasswordInput {
  email: string;
  otp: string;
  password: string;
  passwordConfirmation: string;
}

export const authApi = {
  login: (input: LoginInput) => http.post('/auth/login', authTokenSchema, { body: input }),

  register: (input: RegisterInput) =>
    http.post('/auth/register', authTokenSchema, {
      body: {
        name: input.name,
        email: input.email,
        password: input.password,
        password_confirmation: input.passwordConfirmation,
      },
    }),

  logout: () => http.post('/auth/logout', emptyDataSchema),

  me: (signal?: AbortSignal) =>
    http.get('/auth/me', currentUserSchema, { ...(signal && { signal }) }),

  forgotPassword: (email: string) =>
    http.post('/auth/forgot-password', forgotPasswordSchema, { body: { email } }),

  verifyResetOtp: (input: { email: string; otp: string }) =>
    http.post('/auth/verify-reset-otp', emptyDataSchema, { body: input }),

  resetPassword: (input: ResetPasswordInput) =>
    http.post('/auth/reset-password', emptyDataSchema, {
      body: {
        email: input.email,
        otp: input.otp,
        password: input.password,
        password_confirmation: input.passwordConfirmation,
      },
    }),
};
