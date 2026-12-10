import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { Alert } from './Alert';

describe('Alert', () => {
  it('announces errors assertively', () => {
    render(<Alert>Failed</Alert>);
    expect(screen.getByRole('alert')).toHaveTextContent('Failed');
  });

  it('announces success politely', () => {
    render(<Alert variant="success">Saved</Alert>);
    expect(screen.getByRole('status')).toHaveTextContent('Saved');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Alert variant="success">Saved</Alert>);
    await expectNoA11yViolations(container);
  });
});
