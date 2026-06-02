import { test, expect } from '@fixtures/subscription-fixtures';
import { randomAlertName } from '@utils/random.utils';

const ALERT_DATA = {
  city: 'Hanoi',
  minPrice: '500000',
  maxPrice: '5000000',
  minBedrooms: '2',
  propertyType: 'apartment',
};

test.describe('Alert – Create (happy path)', () => {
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

  test('redirects to /alerts with "Alert created" flash and Active status', async ({
    page,
    alertsPage,
  }) => {
    await expect(page).toHaveURL('/alerts');
    await expect(alertsPage.flashAlert).toContainText('Alert created');
    const data = await alertsPage.getAlertData(alertName);
    expect(data.name).toContain(alertName);
    expect(data.city).toContain(ALERT_DATA.city);
    expect(data.status).toBe('Active');
    expect(Number(data.matchCount)).toBeGreaterThanOrEqual(0);
  });

  test('all submitted field values are saved – verified via edit form pre-fill', async ({
    alertsPage,
    alertFormPage,
  }) => {
    await alertsPage.editAlertByName(alertName);
    await expect(alertFormPage.nameInput).toHaveValue(alertName);
    await expect(alertFormPage.cityInput).toHaveValue(ALERT_DATA.city);
    await expect(alertFormPage.minPriceInput).toHaveValue(ALERT_DATA.minPrice);
    await expect(alertFormPage.maxPriceInput).toHaveValue(ALERT_DATA.maxPrice);
    await expect(alertFormPage.minBedroomsInput).toHaveValue(ALERT_DATA.minBedrooms);
    await expect(alertFormPage.propertyTypeSelect).toHaveValue(ALERT_DATA.propertyType);
  });

  // Verifies the most recent alert setup email has a valid unsubscribe link.
  // Uses getLatestAlertSetupEmailUrl() to target the email from this test's beforeEach
  // rather than checking any historic email for DEMO_EMAIL.
  test('sends a confirmation email with a valid unsubscribe link', async ({ mailService }) => {
    const unsubscribeUrl = await mailService.getLatestAlertSetupEmailUrl();
    expect(unsubscribeUrl).toContain('/alerts/');
    expect(unsubscribeUrl).toContain('unsubscribe');
  });
});
