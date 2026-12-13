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

test.describe('phone layout', () => {
  test.use({ viewport: { width: 390, height: 780 } });

  for (const [language, brandButton] of [
    ['English', 'العربية'],
    ['Arabic', 'English'],
  ] as const) {
    test(`the top bar fits a phone and keeps the brand readable (${language})`, async ({
      page,
    }) => {
      await page.goto('/login');
      await page.getByRole('button', { name: 'Fill in the Administrator account' }).click();
      await page.getByRole('button', { name: 'Sign in' }).click();
      await expect(page).toHaveURL('/');

      if (language === 'Arabic') {
        await page.getByRole('button', { name: 'العربية' }).click();
        await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      }

      const header = page.getByRole('banner');
      const brand = header.getByRole('link', { name: 'CollabSpace' });
      const actions = [
        header.getByRole('button', { name: brandButton }),
        header.getByRole('button', { name: /Notifications|الإشعارات/ }),
        header.getByRole('button', { name: /Sign out|تسجيل الخروج/ }),
      ];

      // Nothing overlaps the brand, and the whole brand is inside the screen.
      const brandBox = await brand.boundingBox();
      expect(brandBox).not.toBeNull();
      for (const action of actions) {
        const box = await action.boundingBox();
        expect(box).not.toBeNull();
        const overlapsHorizontally =
          box!.x < brandBox!.x + brandBox!.width && brandBox!.x < box!.x + box!.width;
        const sameRow = Math.abs(box!.y - brandBox!.y) < brandBox!.height;
        expect(overlapsHorizontally && sameRow).toBe(false);
      }
      expect(brandBox!.x).toBeGreaterThanOrEqual(0);
      expect(brandBox!.x + brandBox!.width).toBeLessThanOrEqual(390);

      // The page itself never scrolls sideways (the tab strip scrolls on its own).
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
