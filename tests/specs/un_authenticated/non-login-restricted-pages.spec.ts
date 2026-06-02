import { test, expect } from '@fixtures/fixtures';

test.describe('Non-login verification – Restricted pages (unauthenticated)', () => {
  test('GET /alerts redirects to sign in', async ({ page }) => {
    await page.goto('/alerts');
    await expect(page).toHaveURL('/users/sign_in');
  });

  test('GET /alerts/new redirects to sign in', async ({ page }) => {
    await page.goto('/alerts/new');
    await expect(page).toHaveURL('/users/sign_in');
  });
});
