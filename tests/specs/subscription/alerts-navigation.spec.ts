import { test, expect } from '@fixtures/subscription-fixtures';

test.describe('Alerts dashboard – Navigation', () => {
  test.beforeEach(async ({ alertsPage }) => {
    await alertsPage.goto();
  });

  test('brand link navigates to listing page', async ({ page, navBar }) => {
    await navBar.clickBrand();
    await expect(page).toHaveURL('/');
  });

  test('nav Listings link navigates to listings page', async ({ page, navBar }) => {
    await navBar.navListings.click();
    await expect(page).toHaveURL('/listings');
  });

  test('nav Alerts link stays on /alerts', async ({ page, navBar }) => {
    await navBar.clickAlerts();
    await expect(page).toHaveURL('/alerts');
  });

  test('"New Alert" button navigates to new alert form', async ({ page, alertsPage }) => {
    await alertsPage.clickNewAlert();
    await expect(page).toHaveURL('/alerts/new');
  });

  test('sign-out navigates to listing page and shows sign-in in nav', async ({
    page,
    navBar,
  }) => {
    await navBar.clickSignOut();
    await expect(page).toHaveURL('/');
    await expect(navBar.navSignIn).toBeVisible();
  });
});
