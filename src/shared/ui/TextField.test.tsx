import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { TextField } from './TextField';

describe('TextField', () => {
  it('labels the input and accepts typing', async () => {
    render(<TextField label="Email" />);
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.co');
    expect(screen.getByLabelText('Email')).toHaveValue('a@b.co');
  });

  it('marks the input invalid and links the error message', () => {
    render(<TextField label="Email" hint="Work email" error="Enter a valid email." />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Work email Enter a valid email.');
  });

  it('can be disabled', () => {
    render(<TextField label="Email" disabled />);
    expect(screen.getByLabelText('Email')).toBeDisabled();
  });

  it('has no accessibility violations with an error', async () => {
    const { container } = render(<TextField label="Email" error="Required" />);
    await expectNoA11yViolations(container);
  });
});
