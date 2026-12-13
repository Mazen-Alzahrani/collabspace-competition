import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '@/test/axe';
import { TextAreaField } from './TextAreaField';

describe('TextAreaField', () => {
  it('labels the field and accepts typing', async () => {
    render(<TextAreaField label="Description" />);
    await userEvent.type(screen.getByLabelText('Description'), 'Hello');
    expect(screen.getByLabelText('Description')).toHaveValue('Hello');
  });

  it('marks the field invalid and links the error message', () => {
    render(<TextAreaField label="Description" error="Too long." />);
    const field = screen.getByLabelText('Description');
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAccessibleDescription('Too long.');
  });

  it('has no accessibility violations with an error', async () => {
    const { container } = render(<TextAreaField label="Description" error="Required" />);
    await expectNoA11yViolations(container);
  });
});
