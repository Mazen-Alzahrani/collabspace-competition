import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toAppError } from '@/shared/lib/app-error';
import { authSession } from '../model/session';
import { authApi, type LoginInput, type RegisterInput, type ResetPasswordInput } from './auth.api';

/** Errors reach the UI already converted to AppError (single conversion point). */
async function asAppError<T>(promise: Promise<T>): Promise<T> {
  try {
    return await promise;
  } catch (error) {
    throw toAppError(error);
  }
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => asAppError(authApi.login(input)),
    onSuccess: ({ token }, input) => {
      queryClient.clear();
      authSession.save(token, input.remember);
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RegisterInput) => asAppError(authApi.register(input)),
    onSuccess: ({ token }) => {
      queryClient.clear();
      authSession.save(token, false);
    },
  });
}

/** Ends the local session even if the server call fails (expired token, offline). */
export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => asAppError(authApi.logout()),
    onSettled: () => {
      authSession.clear();
      queryClient.clear();
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) => asAppError(authApi.forgotPassword(email)),
  });
}

export function useVerifyResetOtp() {
  return useMutation({
    mutationFn: (input: { email: string; otp: string }) =>
      asAppError(authApi.verifyResetOtp(input)),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (input: ResetPasswordInput) => asAppError(authApi.resetPassword(input)),
  });
}
