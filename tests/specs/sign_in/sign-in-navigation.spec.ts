import { test, expect } from '@fixtures/fixtures';

test.describe('Sign in page – Navigation', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('brand link navigates to listing page', async ({ page, navBar }) => {
    await navBar.clickBrand();
    await expect(page).toHaveURL('/');
  });

  test('nav Listings link navigates to listing page', async ({ page, navBar }) => {
    await navBar.navListings.click();
    await expect(page).toHaveURL('/listings');
  });

  test('nav Sign up link navigates to sign up page', async ({ page, navBar }) => {
    await navBar.clickSignUp();
    await expect(page).toHaveURL('/users/sign_up');
  });

  test('"Sign up" link in form navigates to sign up page', async ({ page, loginPage }) => {
    await loginPage.signUpLink.click();
    await expect(page).toHaveURL('/users/sign_up');
  });

  test('"Forgot your password?" link navigates to forgot password page', async ({
    page,
    loginPage,
  }) => {
    await loginPage.forgotPasswordLink.click();
    await expect(page).toHaveURL('/users/password/new');
  });

  test('"Didn\'t receive confirmation instructions?" link navigates to confirmation page', async ({
    page,
  }) => {
    await page.getByRole('link', { name: "Didn't receive confirmation instructions?" }).click();
    await expect(page).toHaveURL('/users/confirmation/new');
  });

  test('direct URL navigation to /users/sign_in stays on sign in page', async ({ page }) => {
    await page.goto('/users/sign_in');
    await expect(page).toHaveURL('/users/sign_in');
  });
});
