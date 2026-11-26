import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('renders the home route through the router', async () => {
    render(<App />);
    expect(
      await screen.findByRole('heading', { name: 'CollabSpace', level: 1 }),
    ).toBeInTheDocument();
  });
});
