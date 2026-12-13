import { describe, expect, it } from 'vitest';
import { PRODUCTION_URL } from '@/shared/config/demo';
import { showDemoUnavailable } from './unavailable';

describe('showDemoUnavailable', () => {
  it('replaces a blank root with a message and a link to the production site', () => {
    document.body.innerHTML = '<div id="root"></div>';

    showDemoUnavailable();

    expect(document.getElementById('root')?.textContent).toContain(
      "The demo can't start in this browser",
    );
    expect(document.querySelector('a')?.getAttribute('href')).toBe(PRODUCTION_URL);
  });
});
