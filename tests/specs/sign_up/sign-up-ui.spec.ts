import { test, expect } from '@fixtures/fixtures';

test.describe('Sign up page – UI elements', () => {
  test.beforeEach(async ({ registrationPage }) => {
    await registrationPage.goto();
  });

  test('page title is "Sign up"', async ({ page }) => {
    await expect(page).toHaveTitle('Sign up');
  });

  test('"Create an account" heading is visible', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Create an account' })).toBeVisible();
  });

  test('sign-up form is visible', async ({ registrationPage }) => {
    await expect(registrationPage.form).toBeVisible();
  });

  test('name field is visible and editable', async ({ registrationPage }) => {
    await expect(registrationPage.nameInput).toBeVisible();
    await expect(registrationPage.nameInput).toBeEditable();
  });

  test('email field is visible and editable', async ({ registrationPage }) => {
    await expect(registrationPage.emailInput).toBeVisible();
    await expect(registrationPage.emailInput).toBeEditable();
  });

  test('password field is visible and editable', async ({ registrationPage }) => {
    await expect(registrationPage.passwordInput).toBeVisible();
    await expect(registrationPage.passwordInput).toBeEditable();
  });

  test('password confirmation field is visible and editable', async ({ registrationPage }) => {
    await expect(registrationPage.passwordConfirmationInput).toBeVisible();
    await expect(registrationPage.passwordConfirmationInput).toBeEditable();
  });

  test('submit button is visible', async ({ registrationPage }) => {
    await expect(registrationPage.submitButton).toBeVisible();
  });

  test('"Log in" link is visible', async ({ registrationPage }) => {
    await expect(registrationPage.logInLink).toBeVisible();
  });

  test('"Didn\'t receive confirmation instructions?" link is visible', async ({ page }) => {
    await expect(
      page.getByRole('link', { name: "Didn't receive confirmation instructions?" }),
    ).toBeVisible();
  });
});
