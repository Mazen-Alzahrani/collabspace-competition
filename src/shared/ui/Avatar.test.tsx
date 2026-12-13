import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Avatar } from './Avatar';

describe('Avatar', () => {
  it('shows two-letter initials when there is no image', () => {
    const { container } = render(<Avatar name="Sara Ali" />);
    expect(container).toHaveTextContent('SA');
  });

  it('uses one letter for a single-word name', () => {
    const { container } = render(<Avatar name="mazen" />);
    expect(container).toHaveTextContent('M');
  });

  it('renders the image, and falls back to initials if it fails to load', () => {
    const { container } = render(<Avatar name="Sara Ali" src="https://example.com/a.png" />);
    const image = container.querySelector('img');
    expect(image).toHaveAttribute('src', 'https://example.com/a.png');
    if (!image) throw new Error('expected an image');
    fireEvent.error(image);
    expect(container.querySelector('img')).toBeNull();
    expect(container).toHaveTextContent('SA');
  });

  it('is hidden from assistive tech (the name is shown next to it)', () => {
    const { container } = render(<Avatar name="Sara Ali" />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });
});
