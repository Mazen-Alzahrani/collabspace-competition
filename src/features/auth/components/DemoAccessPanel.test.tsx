import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DEMO_ACCOUNTS, DEMO_PASSWORD, PRODUCTION_URL } from '@/shared/config/demo';
import { expectNoA11yViolations } from '@/test/axe';
import { DemoAccessPanel } from './DemoAccessPanel';

describe('DemoAccessPanel', () => {
  it('lists every demo account, the shared password and the real-API note', () => {
    render(<DemoAccessPanel onFill={vi.fn<(email: string, password: string) => void>()} />);
    for (const account of DEMO_ACCOUNTS) {
      expect(screen.getByText(account.email)).toBeInTheDocument();
    }
    expect(screen.getByText(DEMO_PASSWORD)).toBeInTheDocument();
    expect(screen.getByText(/real CollabSpace API/)).toBeInTheDocument();
    expect(screen.getByText(/genuine administrator account/)).toBeInTheDocument();
  });

  it('links back to the production site', () => {
    render(<DemoAccessPanel onFill={vi.fn<(email: string, password: string) => void>()} />);
    const link = screen.getByRole('link', { name: 'Open the production site' });
    expect(link).toHaveAttribute('href', PRODUCTION_URL);
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
  });

  it('fills the form with the chosen account', async () => {
    const onFill = vi.fn<(email: string, password: string) => void>();
    render(<DemoAccessPanel onFill={onFill} />);
    await userEvent.click(
      screen.getByRole('button', { name: 'Fill in the Project Manager account' }),
    );
    expect(onFill).toHaveBeenCalledWith('pm@demo.com', DEMO_PASSWORD);
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <DemoAccessPanel onFill={vi.fn<(email: string, password: string) => void>()} />,
    );
    await expectNoA11yViolations(container);
  });
});
