import { test, expect } from '@fixtures/fixtures';

test.describe('Sign in page – UI elements', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('page title is "Sign in"', async ({ page }) => {
    await expect(page).toHaveTitle('Sign in');
  });

  test('sign-in form is visible', async ({ loginPage }) => {
    await expect(loginPage.form).toBeVisible();
  });

  test('email field is visible and editable', async ({ loginPage }) => {
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.emailInput).toBeEditable();
  });

  test('password field is visible and editable', async ({ loginPage }) => {
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeEditable();
  });

  test('remember me checkbox is visible and toggleable', async ({ loginPage }) => {
    await expect(loginPage.rememberMeCheckbox).toBeVisible();
    await loginPage.rememberMeCheckbox.check();
    await expect(loginPage.rememberMeCheckbox).toBeChecked();
    await loginPage.rememberMeCheckbox.uncheck();
    await expect(loginPage.rememberMeCheckbox).not.toBeChecked();
  });

  test('submit button is visible', async ({ loginPage }) => {
    await expect(loginPage.submitButton).toBeVisible();
  });

  test('"Forgot your password?" link is visible', async ({ loginPage }) => {
    await expect(loginPage.forgotPasswordLink).toBeVisible();
  });

  test('"Sign up" link is visible', async ({ loginPage }) => {
    await expect(loginPage.signUpLink).toBeVisible();
  });

  test('"Didn\'t receive confirmation instructions?" link is visible', async ({ page }) => {
    await expect(
      page.getByRole('link', { name: "Didn't receive confirmation instructions?" }),
    ).toBeVisible();
  });
});
