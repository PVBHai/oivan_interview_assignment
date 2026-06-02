import { test, expect } from '@fixtures/fixtures';

test.describe('Non-login verification – Navigation bar (unauthenticated)', () => {
  test('shows brand, Listings, Sign in and Sign up – no Alerts or user email', async ({
    page,
    navBar,
  }) => {
    await page.goto('/');
    await expect(navBar.brand).toBeVisible();
    await expect(navBar.navListings).toBeVisible();
    await expect(navBar.navSignIn).toBeVisible();
    await expect(navBar.navSignUp).toBeVisible();
    await expect(navBar.navAlerts).not.toBeVisible();
    await expect(navBar.currentUserEmail).not.toBeVisible();
    await expect(navBar.signOut).not.toBeVisible();
  });
});
