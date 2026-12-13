import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { server } from '@/test/msw/server';
import { renderWithRouter } from '@/test/test-utils';
import { authSession } from '../model/session';
import { API, STORAGE_KEY, tokenResponse, validationError } from '../test-fixtures';
import { LoginForm } from './LoginForm';

async function fillAndSubmit(options: { remember?: boolean } = {}) {
  const user = userEvent.setup();
  await user.type(await screen.findByLabelText('Email'), 'sara@example.com');
  await user.type(screen.getByLabelText('Password'), 'secret-pass');
  if (options.remember) await user.click(screen.getByLabelText('Remember me'));
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('LoginForm', () => {
  beforeEach(() => {
    authSession.resetForTests();
  });

  it('shows validation messages when submitted empty', async () => {
    renderWithRouter(<LoginForm onSuccess={vi.fn<() => void>()} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Enter your email.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
  });

  it('signs in for this browser session only by default', async () => {
    let body: unknown;
    server.use(
      http.post(`${API}/auth/login`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(tokenResponse());
      }),
    );
    const onSuccess = vi.fn<() => void>();
    renderWithRouter(<LoginForm onSuccess={onSuccess} />);

    await fillAndSubmit();

    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledOnce());
    expect(body).toEqual({ email: 'sara@example.com', password: 'secret-pass', remember: false });
    expect(sessionStorage.getItem(STORAGE_KEY)).toContain('test-token-123');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('keeps the session across browser restarts with "Remember me"', async () => {
    server.use(http.post(`${API}/auth/login`, () => HttpResponse.json(tokenResponse())));
    const onSuccess = vi.fn<() => void>();
    renderWithRouter(<LoginForm onSuccess={onSuccess} />);

    await fillAndSubmit({ remember: true });

    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledOnce());
    expect(localStorage.getItem(STORAGE_KEY)).toContain('test-token-123');
  });

  it('shows wrong-credential errors from the server on the email field', async () => {
    server.use(
      http.post(`${API}/auth/login`, () =>
        HttpResponse.json(
          validationError({ email: ['These credentials do not match our records.'] }),
          { status: 422 },
        ),
      ),
    );
    const onSuccess = vi.fn<() => void>();
    renderWithRouter(<LoginForm onSuccess={onSuccess} />);

    await fillAndSubmit();

    expect(
      await screen.findByText('These credentials do not match our records.'),
    ).toBeInTheDocument();
    expect(onSuccess).not.toHaveBeenCalled();
    expect(authSession.hasToken()).toBe(false);
  });

  it('shows a general alert when the network fails', async () => {
    server.use(http.post(`${API}/auth/login`, () => HttpResponse.error()));
    renderWithRouter(<LoginForm onSuccess={vi.fn<() => void>()} />);

    await fillAndSubmit();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Network problem. Check your connection and try again.',
    );
  });

  it('shows the password-reset notice when asked to', async () => {
    renderWithRouter(<LoginForm onSuccess={vi.fn<() => void>()} showResetNotice />);
    expect(await screen.findByRole('status')).toHaveTextContent('Your password was reset.');
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithRouter(<LoginForm onSuccess={vi.fn<() => void>()} />);
    await screen.findByRole('button', { name: 'Sign in' });
    await expectNoA11yViolations(container);
  });
});
