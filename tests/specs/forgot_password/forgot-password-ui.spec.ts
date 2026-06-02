import { test, expect } from '@fixtures/fixtures';

test.describe('Forgot password page – UI elements', () => {
  test.beforeEach(async ({ forgotPasswordPage }) => {
    await forgotPasswordPage.goto();
  });

  test('"Forgot your password?" heading is visible', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Forgot your password?' })).toBeVisible();
  });

  test('email field is visible and editable', async ({ forgotPasswordPage }) => {
    await expect(forgotPasswordPage.emailInput).toBeVisible();
    await expect(forgotPasswordPage.emailInput).toBeEditable();
  });

  test('submit button is visible', async ({ forgotPasswordPage }) => {
    await expect(forgotPasswordPage.submitButton).toBeVisible();
  });

  test('"Log in" link is visible', async ({ forgotPasswordPage }) => {
    await expect(forgotPasswordPage.logInLink).toBeVisible();
  });

  test('"Sign up" link is visible', async ({ forgotPasswordPage }) => {
    await expect(forgotPasswordPage.signUpLink).toBeVisible();
  });

  test('"Didn\'t receive confirmation instructions?" link is visible', async ({
    forgotPasswordPage,
  }) => {
    await expect(forgotPasswordPage.resendConfirmationLink).toBeVisible();
  });
});
