import { expect, test } from '@playwright/test';

test.describe('layout', () => {
  test('using a demo account scrolls back up and focuses the sign-in button', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 500 });
    await page.goto('/login');

    await page.getByRole('button', { name: 'Fill in the Administrator account' }).click();

    await expect(page.getByRole('button', { name: 'Sign in' })).toBeFocused();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('the top bar stays on one row at a laptop width, in English and Arabic', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/login');
    await page.getByRole('button', { name: 'Fill in the Administrator account' }).click();
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL('/');

    const header = page.getByRole('banner');
    const height = async () => (await header.boundingBox())?.height ?? Number.POSITIVE_INFINITY;
    await expect.poll(height).toBeLessThan(100);

    await page.getByRole('button', { name: 'العربية' }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect.poll(height).toBeLessThan(100);
  });
});
