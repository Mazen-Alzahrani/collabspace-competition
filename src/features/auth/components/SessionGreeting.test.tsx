import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/test-utils';
import { API, userDto } from '../test-fixtures';
import { SessionGreeting } from './SessionGreeting';

const meResponse = {
  success: true,
  message: 'Profile retrieved successfully.',
  data: {
    user: userDto,
    stats: { completed_tasks: 1, total_tasks: 3, hours_worked: 4.5 },
    recent_activities: [],
    teams: [],
    projects: [],
  },
};

describe('SessionGreeting', () => {
  it('shows a loading state, then greets the user by name', async () => {
    server.use(http.get(`${API}/auth/me`, () => HttpResponse.json(meResponse)));
    renderWithProviders(<SessionGreeting />);
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Hi, Sara Ali' })).toBeInTheDocument();
  });

  it('shows an error with a retry that recovers', async () => {
    let calls = 0;
    server.use(
      http.get(`${API}/auth/me`, () => {
        calls += 1;
        return calls === 1
          ? HttpResponse.json({ message: 'Server Error' }, { status: 500 })
          : HttpResponse.json(meResponse);
      }),
    );
    renderWithProviders(<SessionGreeting />);

    expect(await screen.findByRole('alert')).toHaveTextContent('We could not load your profile.');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: 'Hi, Sara Ali' })).toBeInTheDocument();
  });
});
