import { test, expect } from '@fixtures/fixtures';
import { randomEmail } from '@utils/random.utils';

const VALID_PASSWORD = 'ValidPass123';

test.describe('Sign up page – Registration (happy path)', () => {
  test.beforeEach(async ({ registrationPage }) => {
    await registrationPage.goto();
  });

  /**
   * Full sign-up flow:
   * 1. Fill and submit the registration form
   * 2. App sends a "Confirmation instructions" email (captured by letter_opener)
   * 3. Retrieve the confirmation link from letter_opener
   * 4. Visit the link to confirm the account
   * 5. Log in with the newly confirmed credentials
   */
  test('registers, confirms email via letter opener, then logs in successfully', async ({
    page,
    registrationPage,
    mailService,
    loginPage,
    navBar,
  }) => {
    const email = randomEmail();

    // ── Step 1: Submit registration form ──────────────────────────────────────
    await registrationPage.register({
      name: 'Test User',
      email,
      password: VALID_PASSWORD,
    });

    // App stays on sign-up and shows a "confirmation email sent" notice
    await expect(page).toHaveURL('/users/sign_up');
    await expect(registrationPage.flashAlert).toBeVisible();

    // ── Step 2: Retrieve confirmation link from letter_opener ──────────────────
    const confirmationUrl = await mailService.getConfirmationUrl(email);

    // ── Step 3: Confirm the account ───────────────────────────────────────────
    await page.goto(confirmationUrl);
    // Devise redirects to sign-in with a success notice after confirmation
    await expect(page).toHaveURL('/users/sign_in');
    await expect(registrationPage.flashAlert).toBeVisible();

    // ── Step 4: Log in with the confirmed account ─────────────────────────────
    await loginPage.loginAndWait({ email, password: VALID_PASSWORD });
    await expect(page).toHaveURL('/');
    await expect(navBar.currentUserEmail).toBeVisible();
    await expect(navBar.navAlerts).toBeVisible();
  });
});
