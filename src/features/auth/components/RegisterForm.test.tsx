import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { server } from '@/test/msw/server';
import { renderWithRouter } from '@/test/test-utils';
import { authSession } from '../model/session';
import { API, tokenResponse, validationError } from '../test-fixtures';
import { RegisterForm } from './RegisterForm';

async function fill(confirmation = 'long-password') {
  const user = userEvent.setup();
  await user.type(await screen.findByLabelText('Full name'), 'Sara Ali');
  await user.type(screen.getByLabelText('Email'), 'sara@example.com');
  await user.type(screen.getByLabelText('Password'), 'long-password');
  await user.type(screen.getByLabelText('Confirm password'), confirmation);
  await user.click(screen.getByRole('button', { name: 'Create account' }));
}

describe('RegisterForm', () => {
  beforeEach(() => {
    authSession.resetForTests();
  });

  it('flags mismatched passwords before calling the API', async () => {
    renderWithRouter(<RegisterForm onSuccess={vi.fn<() => void>()} />);
    await fill('something-else');
    expect(await screen.findByText('Passwords do not match.')).toBeInTheDocument();
  });

  it('creates the account, signs the user in and sends snake_case fields', async () => {
    let body: unknown;
    server.use(
      http.post(`${API}/auth/register`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(tokenResponse('Registration successful.'), { status: 201 });
      }),
    );
    const onSuccess = vi.fn<() => void>();
    renderWithRouter(<RegisterForm onSuccess={onSuccess} />);

    await fill();

    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledOnce());
    expect(body).toEqual({
      name: 'Sara Ali',
      email: 'sara@example.com',
      password: 'long-password',
      password_confirmation: 'long-password',
    });
    expect(authSession.getToken()).toBe('test-token-123');
  });

  it('shows "email already taken" from the server on the email field', async () => {
    server.use(
      http.post(`${API}/auth/register`, () =>
        HttpResponse.json(validationError({ email: ['The email has already been taken.'] }), {
          status: 422,
        }),
      ),
    );
    renderWithRouter(<RegisterForm onSuccess={vi.fn<() => void>()} />);
    await fill();
    expect(await screen.findByText('The email has already been taken.')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithRouter(<RegisterForm onSuccess={vi.fn<() => void>()} />);
    await screen.findByRole('button', { name: 'Create account' });
    await expectNoA11yViolations(container);
  });
});
