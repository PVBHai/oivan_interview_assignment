import { test, expect } from '@fixtures/fixtures';

test.describe('Forgot password page – Navigation', () => {
  test.beforeEach(async ({ forgotPasswordPage }) => {
    await forgotPasswordPage.goto();
  });

  test('brand link navigates to listing page', async ({ page, navBar }) => {
    await navBar.clickBrand();
    await expect(page).toHaveURL('/');
  });

  test('nav Listings link navigates to listing page', async ({ page, navBar }) => {
    await navBar.navListings.click();
    await expect(page).toHaveURL('/listings');
  });

  test('nav Sign in link navigates to sign in page', async ({ page, navBar }) => {
    await navBar.clickSignIn();
    await expect(page).toHaveURL('/users/sign_in');
  });

  test('nav Sign up link navigates to sign up page', async ({ page, navBar }) => {
    await navBar.clickSignUp();
    await expect(page).toHaveURL('/users/sign_up');
  });

  test('"Log in" link navigates to sign in page', async ({ page, forgotPasswordPage }) => {
    await forgotPasswordPage.logInLink.click();
    await expect(page).toHaveURL('/users/sign_in');
  });

  test('"Sign up" link navigates to sign up page', async ({ page, forgotPasswordPage }) => {
    await forgotPasswordPage.signUpLink.click();
    await expect(page).toHaveURL('/users/sign_up');
  });

  test('"Didn\'t receive confirmation instructions?" link navigates to confirmation page', async ({
    page,
    forgotPasswordPage,
  }) => {
    await forgotPasswordPage.resendConfirmationLink.click();
    await expect(page).toHaveURL('/users/confirmation/new');
  });
});
