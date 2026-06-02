import { test, expect } from '@fixtures/fixtures';
import { randomEmail } from '@utils/random.utils';

const DEMO_EMAIL = 'demo@example.com';

test.describe('Forgot password page – Reset request', () => {
  test.beforeEach(async ({ forgotPasswordPage }) => {
    await forgotPasswordPage.goto();
  });

  // ── Happy path ────────────────────────────────────────────────────────────

  test('submitting a registered email shows success notice', async ({
    page,
    forgotPasswordPage,
  }) => {
    await forgotPasswordPage.requestReset(DEMO_EMAIL);
    // Devise redirects to sign-in with a "reset instructions sent" notice
    await expect(page).toHaveURL('/users/sign_in');
    await expect(page.locator('[data-test="flash-notice"], [data-test="flash-alert"]')).toBeVisible();
  });

  // ── Security: Devise does not reveal whether an email is registered ───────

  test('submitting an unregistered email does not expose whether the address exists', async ({
    page,
    forgotPasswordPage,
  }) => {
    await forgotPasswordPage.requestReset(randomEmail());
    // The app should not display a "email not found" type error — no enumeration.
    // Stays on /users/password/new (or redirects); either way no user-not-found error.
    await expect(page).not.toHaveURL(/\/500|\/error/);
    await expect(page.locator('body')).not.toContainText('not found');
    await expect(page.locator('body')).not.toContainText('no account');
  });

  // ── Failure / validation cases ────────────────────────────────────────────

  test('prevents submission with blank email', async ({ page, forgotPasswordPage }) => {
    await forgotPasswordPage.submit();
    await expect(page).toHaveURL('/users/password/new');
  });

  test('prevents submission with invalid email format', async ({
    page,
    forgotPasswordPage,
  }) => {
    // Bypass HTML5 type=email so the request reaches the server
    await page.evaluate(() => {
      const el = document.querySelector('#user_email') as HTMLInputElement;
      if (el) el.type = 'text';
    });
    await forgotPasswordPage.requestReset('notanemail');
    // Should stay on the page and show a validation error
    await expect(page).toHaveURL('/users/password/new');
  });
});
