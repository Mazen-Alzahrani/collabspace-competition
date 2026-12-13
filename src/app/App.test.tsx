import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('sends signed-out visitors to the sign-in page', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Welcome back', level: 1 })).toBeVisible();
    expect(window.location.pathname).toBe('/login');
  });
});
