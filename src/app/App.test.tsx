import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('sends signed-out visitors to the sign-in page', async () => {
    render(<App />);
    // The sign-in page is a lazy chunk: allow for a busy machine (the default 1 s is too tight).
    const heading = await screen.findByRole(
      'heading',
      { name: 'Welcome back', level: 1 },
      { timeout: 8000 },
    );
    expect(heading).toBeVisible();
    expect(window.location.pathname).toBe('/login');
  }, 10_000);
});
