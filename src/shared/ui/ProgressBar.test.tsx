import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgressBar } from './ProgressBar';

describe('ProgressBar', () => {
  it('exposes its label and value as a progressbar', () => {
    render(<ProgressBar label="Pending Tasks" value={30} />);
    expect(screen.getByRole('progressbar', { name: 'Pending Tasks' })).toHaveValue(30);
  });

  it('clamps out-of-range and non-finite values', () => {
    const { rerender } = render(<ProgressBar label="Progress" value={150} />);
    expect(screen.getByRole('progressbar')).toHaveValue(100);
    rerender(<ProgressBar label="Progress" value={-5} />);
    expect(screen.getByRole('progressbar')).toHaveValue(0);
    rerender(<ProgressBar label="Progress" value={Number.NaN} />);
    expect(screen.getByRole('progressbar')).toHaveValue(0);
  });
});
