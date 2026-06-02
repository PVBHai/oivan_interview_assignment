import { test, expect } from '@fixtures/fixtures';

test.describe('Non-login verification – Accessible pages (unauthenticated)', () => {
  test('listing page (/) is publicly accessible', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL('/');
    await expect(page).toHaveTitle('Listings');
  });

  test('sign in page is publicly accessible', async ({ page }) => {
    await page.goto('/users/sign_in');
    await expect(page).toHaveURL('/users/sign_in');
    await expect(page).toHaveTitle('Sign in');
  });

  test('sign up page is publicly accessible', async ({ page }) => {
    await page.goto('/users/sign_up');
    await expect(page).toHaveURL('/users/sign_up');
    await expect(page).toHaveTitle('Sign up');
  });

  test('forgot password page is publicly accessible', async ({ page }) => {
    await page.goto('/users/password/new');
    await expect(page).toHaveURL('/users/password/new');
    await expect(page.getByRole('heading', { name: 'Forgot your password?' })).toBeVisible();
  });

  test('letter opener page is publicly accessible', async ({ page }) => {
    await page.goto('/letter_opener');
    await expect(page).not.toHaveURL(/\/users\/sign_in/);
  });

  // BUG-009: /letter_opener is world-readable — any visitor can see all outgoing emails
  // (confirmation tokens, unsubscribe links) for every user. Should require authentication.
  test.fail('letter opener requires authentication (security — BUG-009)', async ({ page }) => {
    await page.goto('/letter_opener');
    await expect(page).toHaveURL(/\/users\/sign_in/);
  });
});
