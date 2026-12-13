import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api/api-error';
import { LoadError, LoadingBlock } from './StateBlocks';

describe('LoadingBlock', () => {
  it('announces the loading label politely', () => {
    render(<LoadingBlock label="Loading…" />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
  });
});

describe('LoadError', () => {
  it('says what failed, why, and lets the user retry', async () => {
    const onRetry = vi.fn<() => void>();
    render(
      <LoadError title="We could not load it." error={new ApiError(404, 'x')} onRetry={onRetry} />,
    );
    expect(screen.getByText('We could not load it.')).toBeInTheDocument();
    expect(screen.getByText('We could not find what you were looking for.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
