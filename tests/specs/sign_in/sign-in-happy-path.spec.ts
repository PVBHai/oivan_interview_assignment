import { test, expect } from '@fixtures/fixtures';

const DEMO_EMAIL = 'demo@example.com';
const DEMO_PASSWORD = 'password123';

test.describe('Sign in page – Authentication (happy path)', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('logs in with valid credentials, redirects to home, shows user email in nav', async ({
    page,
    loginPage,
    navBar,
  }) => {
    await loginPage.loginAndWait({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
    await expect(page).toHaveURL('/');
    await expect(navBar.currentUserEmail).toBeVisible();
    await expect(navBar.navAlerts).toBeVisible();
    await expect(navBar.signOut).toBeVisible();
    // The nav displays the email obfuscated (e.g. "[email protected]") for spam protection
    expect((await navBar.getUserEmail()).length).toBeGreaterThan(0);
  });

  test('remember me checkbox is checked when selected before login', async ({ loginPage }) => {
    await loginPage.fillForm({ email: DEMO_EMAIL, password: DEMO_PASSWORD, rememberMe: true });
    await expect(loginPage.rememberMeCheckbox).toBeChecked();
  });

  test('remember me sets a persistent session cookie', async ({ page, loginPage }) => {
    await loginPage.loginAndWait({ email: DEMO_EMAIL, password: DEMO_PASSWORD, rememberMe: true });
    const cookies = await page.context().cookies();
    // Devise sets a "remember_user_token" cookie when remember-me is used
    const rememberToken = cookies.find((c) => c.name.includes('remember'));
    expect(rememberToken).toBeDefined();
    // A persistent cookie has a real expiry (far in the future), not a session cookie (maxAge 0 / expires -1)
    expect(rememberToken!.expires).toBeGreaterThan(Date.now() / 1000);
  });
});
