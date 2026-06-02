import { test, expect } from '@fixtures/subscription-fixtures';
import { randomAlertName } from '@utils/random.utils';

const ALERT_DATA = {
  city: 'Hanoi',
  minPrice: '500000',
  maxPrice: '5000000',
  minBedrooms: '2',
  propertyType: 'apartment',
};

test.describe('Alerts dashboard – UI elements', () => {
  test.beforeEach(async ({ alertsPage }) => {
    await alertsPage.goto();
  });

  test('page title is "My Alerts"', async ({ page }) => {
    await expect(page).toHaveTitle('My Alerts');
  });

  test('"New Alert" button is visible and enabled', async ({ alertsPage }) => {
    await expect(alertsPage.newAlertButton).toBeVisible();
    await expect(alertsPage.newAlertButton).toBeEnabled();
  });

  test('nav shows Alerts, user email and sign-out – no sign-in or sign-up', async ({ navBar }) => {
    await expect(navBar.navAlerts).toBeVisible();
    await expect(navBar.currentUserEmail).toBeVisible();
    await expect(navBar.signOut).toBeVisible();
    await expect(navBar.navSignIn).not.toBeVisible();
    await expect(navBar.navSignUp).not.toBeVisible();
  });

  // ── Alert row elements (require an existing alert) ──────────────────────────

  test.describe('alert row elements', () => {
    let alertName: string;

    test.beforeEach(async ({ alertFormPage }) => {
      alertName = randomAlertName();
      await alertFormPage.gotoNew();
      await alertFormPage.createAlert({ name: alertName, ...ALERT_DATA });
    });

    test.afterEach(async ({ alertsPage }) => {
      await alertsPage.goto();
      if (await alertsPage.isAlertVisible(alertName)) {
        await alertsPage.deleteAlertByName(alertName);
      }
    });

    test('row displays name, city, match count and "Active" status', async ({ alertsPage }) => {
      const row = alertsPage.getAlertRowByName(alertName);
      await expect(row.getByTestId('alert-name')).toContainText(alertName);
      await expect(row.getByTestId('alert-city')).toContainText(ALERT_DATA.city);
      await expect(row.getByTestId('alert-status')).toContainText('Active');
      const count = await row.getByTestId('alert-match-count').textContent();
      expect(Number(count)).toBeGreaterThanOrEqual(0);
    });

    test('row shows Edit, Unsubscribe and Delete action buttons', async ({ alertsPage }) => {
      const row = alertsPage.getAlertRowByName(alertName);
      await expect(row.getByTestId('edit-alert')).toBeVisible();
      await expect(row.getByTestId('unsubscribe-alert')).toBeVisible();
      await expect(row.getByTestId('delete-alert')).toBeVisible();
    });
  });
});
