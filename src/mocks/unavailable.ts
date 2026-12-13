import { PRODUCTION_URL } from '@/shared/config/demo';

/**
 * Plain-DOM fallback for when the in-browser API cannot start (service workers blocked, as in some
 * in-app browsers). It avoids React and i18n on purpose: it must work when everything else failed.
 */
export function showDemoUnavailable(): void {
  const root = document.getElementById('root') ?? document.body;

  const wrapper = document.createElement('div');
  wrapper.setAttribute('role', 'alert');
  wrapper.style.cssText =
    'max-width:32rem;margin:4rem auto;padding:1.5rem;font:16px/1.5 system-ui,sans-serif;text-align:center';

  const title = document.createElement('h1');
  title.textContent = "The demo can't start in this browser";
  title.style.cssText = 'font-size:1.25rem;margin:0 0 .75rem';

  const body = document.createElement('p');
  body.textContent =
    'The demo serves its sample data through a service worker, which this browser blocks (common in in-app browsers). Open this page in Chrome, Edge, Firefox or Safari.';

  const link = document.createElement('a');
  link.href = PRODUCTION_URL;
  link.textContent = 'Or open the production site';

  wrapper.append(title, body, link);
  root.replaceChildren(wrapper);
}
