import { test, expect } from '@fixtures/subscription-fixtures';

test.describe('Alert form – Navigation', () => {
  test.beforeEach(async ({ alertFormPage }) => {
    await alertFormPage.gotoNew();
  });

  test('brand link navigates to listing page', async ({ page, navBar }) => {
    await navBar.clickBrand();
    await expect(page).toHaveURL('/');
  });

  test('nav Listings link navigates to listings page', async ({ page, navBar }) => {
    await navBar.navListings.click();
    await expect(page).toHaveURL('/listings');
  });

  test('nav Alerts link navigates to /alerts', async ({ page, navBar }) => {
    await navBar.clickAlerts();
    await expect(page).toHaveURL('/alerts');
  });

  test('Cancel link navigates back to /alerts without saving', async ({
    page,
    alertFormPage,
  }) => {
    await alertFormPage.nameInput.fill('Should not be saved');
    await alertFormPage.cityInput.fill('Nowhere');
    await alertFormPage.cancelLink.click();
    await expect(page).toHaveURL('/alerts');
  });
});
