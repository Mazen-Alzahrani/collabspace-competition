import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { server } from '@/test/msw/server';
import { renderWithRouter } from '@/test/test-utils';
import '../i18n';
import { AccountMenu } from './AccountMenu';

const API = 'http://localhost/api/v1';

const meResponse = {
  success: true,
  message: 'ok',
  data: {
    user: {
      id: 7,
      name: 'Sara Ali',
      email: 'sara@example.com',
      job_title: 'Designer',
      avatar_url: null,
      available_status: 'available',
      current_project: null,
    },
    stats: { completed_tasks: 1, total_tasks: 3, hours_worked: 4.5 },
  },
};

const meOk = () => server.use(http.get(`${API}/auth/me`, () => HttpResponse.json(meResponse)));
const trigger = () => screen.getByRole('button', { name: 'Account menu' });
/** The router renders asynchronously, so wait for the avatar before using it. */
const ready = () => screen.findByRole('button', { name: 'Account menu' });

describe('AccountMenu', () => {
  it('keeps everything folded into the avatar until it is pressed', async () => {
    meOk();
    renderWithRouter(<AccountMenu />);
    await ready();
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
    expect(screen.queryByText('Sara Ali')).not.toBeInTheDocument();
  });

  it('opens with the name, a notifications link, and sign out', async () => {
    meOk();
    renderWithRouter(<AccountMenu />);
    await ready();
    await userEvent.click(trigger());

    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(await screen.findByText('Sara Ali')).toBeInTheDocument();
    expect(screen.getByText('Designer')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Notifications/ })).toHaveAttribute(
      'href',
      '/notifications',
    );
    expect(screen.getByRole('link', { name: 'My profile' })).toHaveAttribute('href', '/profile');
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeEnabled();
    expect(trigger()).toHaveAttribute('aria-controls');
  });

  it('closes when the avatar is pressed again', async () => {
    meOk();
    renderWithRouter(<AccountMenu />);
    await ready();
    await userEvent.click(trigger());
    await userEvent.click(trigger());
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
  });

  it('closes on Escape and gives focus back to the avatar', async () => {
    meOk();
    renderWithRouter(<AccountMenu />);
    await ready();
    await userEvent.click(trigger());
    await userEvent.click(await screen.findByText('Sara Ali'));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it('closes on a tap outside it', async () => {
    meOk();
    renderWithRouter(
      <>
        <p>Elsewhere</p>
        <AccountMenu />
      </>,
    );
    await ready();
    await userEvent.click(trigger());
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    await userEvent.click(screen.getByText('Elsewhere'));
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
  });

  it('closes when focus moves away with the keyboard', async () => {
    meOk();
    renderWithRouter(
      <>
        <AccountMenu />
        <button type="button">After</button>
      </>,
    );
    await ready();
    await userEvent.click(trigger());
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'My profile' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('link', { name: /Notifications/ })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Sign out' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
  });

  it('keeps sign-out reachable when the profile fails to load', async () => {
    server.use(
      http.get(`${API}/auth/me`, () => HttpResponse.json({ message: 'x' }, { status: 500 })),
    );
    renderWithRouter(<AccountMenu />);
    await ready();
    await userEvent.click(trigger());
    expect(await screen.findByText('Could not load your profile.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeEnabled();
  });

  it('has no accessibility violations, closed or open', async () => {
    meOk();
    const { container } = renderWithRouter(<AccountMenu />);
    await ready();
    await expectNoA11yViolations(container);
    await userEvent.click(trigger());
    await screen.findByText('Sara Ali');
    await expectNoA11yViolations(container);
  });
});
