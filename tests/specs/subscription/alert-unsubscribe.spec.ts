import { test, expect } from '@fixtures/subscription-fixtures';
import { randomAlertName } from '@utils/random.utils';

const ALERT_DATA = {
  city: 'Hanoi',
  minPrice: '500000',
  maxPrice: '5000000',
  minBedrooms: '2',
  propertyType: 'apartment',
};

test.describe('Alert – Unsubscribe', () => {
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

  // ── Pre-condition ──────────────────────────────────────────────────────────

  test('alert status is "Active" before unsubscribing', async ({ alertsPage }) => {
    const data = await alertsPage.getAlertData(alertName);
    expect(data.status).toBe('Active');
  });

  // ── Unsubscribe via dashboard button ───────────────────────────────────────

  test('dashboard Unsubscribe button changes status to "Disabled"', async ({
    alertsPage,
  }) => {
    await alertsPage.unsubscribeAlertByName(alertName);
    const data = await alertsPage.getAlertData(alertName);
    expect(data.status).toBe('Disabled');
  });

  test('dashboard Unsubscribe shows "Alert disabled" flash', async ({
    alertsPage,
  }) => {
    await alertsPage.unsubscribeAlertByName(alertName);
    await expect(alertsPage.flashAlert).toContainText('Alert disabled');
  });

  test('alert remains visible in the list after unsubscribing', async ({
    alertsPage,
  }) => {
    await alertsPage.unsubscribeAlertByName(alertName);
    expect(await alertsPage.isAlertVisible(alertName)).toBeTruthy();
  });

  // BUG-007: disabled alert shows "Unsubscribe" button instead of "Subscribe"
  test.fail('disabled alert shows "Subscribe" button to allow re-subscribing', async ({
    alertsPage,
  }) => {
    await alertsPage.unsubscribeAlertByName(alertName);
    const row = alertsPage.getAlertRowByName(alertName);
    // After disabling, the action button should switch to "Subscribe" (re-enable)
    await expect(row.getByTestId('unsubscribe-alert')).not.toBeVisible();
    await expect(row.getByTestId('subscribe-alert')).toBeVisible();
  });

  // ── Unsubscribe via email link ─────────────────────────────────────────────

  // Uses getLatestAlertSetupEmailUrl() to isolate to the alert created in beforeEach.
  // Relies on letter_opener listing newest emails first and tests running sequentially.
  test('unsubscribe via email link changes status to "Disabled"', async ({
    page,
    alertsPage,
    mailService,
  }) => {
    const unsubscribeUrl = await mailService.getLatestAlertSetupEmailUrl();
    await page.goto(unsubscribeUrl);

    await expect(page).toHaveURL('/alerts');
    await expect(alertsPage.flashAlert).toContainText('Alert disabled');

    const data = await alertsPage.getAlertData(alertName);
    expect(data.status).toBe('Disabled');
  });
});
