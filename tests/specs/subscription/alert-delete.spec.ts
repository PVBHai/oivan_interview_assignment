import { test, expect } from '@fixtures/subscription-fixtures';
import { randomAlertName } from '@utils/random.utils';

const ALERT_DATA = {
  city: 'Hanoi',
  minPrice: '500000',
  maxPrice: '5000000',
  minBedrooms: '2',
  propertyType: 'apartment',
};

test.describe('Alert – Delete', () => {
  let alertName: string;

  test.beforeEach(async ({ alertFormPage }) => {
    alertName = randomAlertName();
    await alertFormPage.gotoNew();
    await alertFormPage.createAlert({ name: alertName, ...ALERT_DATA });
  });

  test('deletes alert and it is no longer visible in the list', async ({ alertsPage }) => {
    await alertsPage.deleteAlertByName(alertName);
    expect(await alertsPage.isAlertVisible(alertName)).toBeFalsy();
  });

  test('alert count decrements by 1 after deletion', async ({ alertsPage }) => {
    const countBefore = await alertsPage.getAlertCount();
    await alertsPage.deleteAlertByName(alertName);
    expect(await alertsPage.getAlertCount()).toBe(countBefore - 1);
  });
});
