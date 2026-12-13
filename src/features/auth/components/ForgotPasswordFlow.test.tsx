import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { renderWithRouter } from '@/test/test-utils';
import { API, validationError } from '../test-fixtures';
import { ForgotPasswordFlow } from './ForgotPasswordFlow';

const ok = (data: unknown = null) => HttpResponse.json({ success: true, message: 'ok', data });

function mockResetEndpoints() {
  const resetBody = vi.fn<(body: unknown) => void>();
  server.use(
    http.post(`${API}/auth/forgot-password`, () => ok({ expires_in_minutes: 10 })),
    http.post(`${API}/auth/verify-reset-otp`, () => ok()),
    http.post(`${API}/auth/reset-password`, async ({ request }) => {
      resetBody(await request.json());
      return ok();
    }),
  );
  return resetBody;
}

async function requestCode(user: ReturnType<typeof userEvent.setup>) {
  await user.type(await screen.findByLabelText('Email'), 'sara@example.com');
  await user.click(screen.getByRole('button', { name: 'Send code' }));
  await screen.findByRole('heading', { name: 'Check your email' });
}

describe('ForgotPasswordFlow', () => {
  it('walks through email, code and new password, then completes', async () => {
    const resetBody = mockResetEndpoints();
    const onComplete = vi.fn<() => void>();
    const user = userEvent.setup();
    renderWithRouter(<ForgotPasswordFlow onComplete={onComplete} />);

    await requestCode(user);
    expect(screen.getByText(/expires in 10 minutes/)).toBeInTheDocument();

    await user.type(screen.getByLabelText('Verification code'), '123456');
    await user.click(screen.getByRole('button', { name: 'Verify code' }));

    await user.type(await screen.findByLabelText('New password'), 'new-password');
    await user.type(screen.getByLabelText('Confirm password'), 'new-password');
    await user.click(screen.getByRole('button', { name: 'Reset password' }));

    await vi.waitFor(() => expect(onComplete).toHaveBeenCalledOnce());
    expect(resetBody).toHaveBeenCalledWith({
      email: 'sara@example.com',
      otp: '123456',
      password: 'new-password',
      password_confirmation: 'new-password',
    });
  });

  it('keeps the user on the code step when the code is wrong', async () => {
    mockResetEndpoints();
    server.use(
      http.post(`${API}/auth/verify-reset-otp`, () =>
        HttpResponse.json(validationError({ otp: ['The code is invalid or has expired.'] }), {
          status: 422,
        }),
      ),
    );
    const user = userEvent.setup();
    renderWithRouter(<ForgotPasswordFlow onComplete={vi.fn<() => void>()} />);

    await requestCode(user);
    await user.type(screen.getByLabelText('Verification code'), '000000');
    await user.click(screen.getByRole('button', { name: 'Verify code' }));

    expect(await screen.findByText('The code is invalid or has expired.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Check your email' })).toBeInTheDocument();
  });

  it('lets the user go back and change the email', async () => {
    mockResetEndpoints();
    const user = userEvent.setup();
    renderWithRouter(<ForgotPasswordFlow onComplete={vi.fn<() => void>()} />);

    await requestCode(user);
    await user.click(screen.getByRole('button', { name: 'Use a different email' }));

    expect(await screen.findByLabelText('Email')).toHaveValue('sara@example.com');
  });

  it('confirms when a new code is sent', async () => {
    mockResetEndpoints();
    const user = userEvent.setup();
    renderWithRouter(<ForgotPasswordFlow onComplete={vi.fn<() => void>()} />);

    await requestCode(user);
    await user.click(screen.getByRole('button', { name: 'Send a new code' }));

    expect(await screen.findByRole('status')).toHaveTextContent('A new code is on its way.');
  });
});
