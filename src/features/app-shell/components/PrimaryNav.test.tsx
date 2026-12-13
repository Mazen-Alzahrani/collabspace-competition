import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithRouter } from '@/test/test-utils';
import { PrimaryNav } from './PrimaryNav';

describe('PrimaryNav', () => {
  it('marks the current page and brings its tab into view', async () => {
    // jsdom has no scrollIntoView, so give it one for this test only.
    const scrollIntoView = vi.fn<(options: ScrollIntoViewOptions) => void>();
    Element.prototype.scrollIntoView = scrollIntoView;
    renderWithRouter(<PrimaryNav />);

    const current = await screen.findByRole('link', { name: 'Dashboard' });
    expect(current).toHaveAttribute('aria-current', 'page');
    await waitFor(() =>
      expect(scrollIntoView).toHaveBeenCalledWith({ inline: 'center', block: 'nearest' }),
    );
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
  });

  it('keeps tabs that are not built yet out of the tab order', async () => {
    renderWithRouter(<PrimaryNav />);
    await screen.findByRole('link', { name: 'Dashboard' });
    expect(screen.getAllByRole('link').length).toBeLessThan(screen.getAllByRole('listitem').length);
  });
});
