import { test, expect } from '@fixtures/fixtures';

test.describe('Sign up page – Navigation', () => {
  test.beforeEach(async ({ registrationPage }) => {
    await registrationPage.goto();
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

  test('"Log in" link navigates to sign in page', async ({ page, registrationPage }) => {
    await registrationPage.logInLink.click();
    await expect(page).toHaveURL('/users/sign_in');
  });

  test('"Didn\'t receive confirmation instructions?" link navigates to confirmation page', async ({
    page,
  }) => {
    await page.getByRole('link', { name: "Didn't receive confirmation instructions?" }).click();
    await expect(page).toHaveURL('/users/confirmation/new');
  });
});
