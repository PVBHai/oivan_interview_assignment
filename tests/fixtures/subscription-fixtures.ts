import { test as base } from '@fixtures/fixtures';

/**
 * Extended test for subscription specs.
 * The `_login` fixture runs automatically before every test:
 *   - chromium project  → page starts unauthenticated → performs login
 *   - chromium-auth     → page already has storageState → skips login
 */
export const test = base.extend<{ _login: void }>({
  _login: [
    async ({ page, loginPage, navBar }, use) => {
      await page.goto('/');
      if (!(await navBar.isAuthenticated())) {
        await loginPage.goto();
        await loginPage.loginAndWait({
          email: process.env.DEMO_EMAIL ?? 'demo@example.com',
          password: process.env.DEMO_PASSWORD ?? 'password123',
        });
      }
      await use();
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
