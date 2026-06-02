import { test, expect } from '@fixtures/subscription-fixtures';
import { randomAlertName } from '@utils/random.utils';

const ORIGINAL_DATA = {
  city: 'Hanoi',
  minPrice: '500000',
  maxPrice: '5000000',
  minBedrooms: '2',
  propertyType: 'apartment',
};

const UPDATED_DATA = {
  city: 'Da Nang',
  minPrice: '1000000',
  maxPrice: '8000000',
  minBedrooms: '3',
  propertyType: 'house',
};

test.describe('Alert – Edit', () => {
  let alertName: string;

  test.beforeEach(async ({ alertFormPage }) => {
    alertName = randomAlertName();
    await alertFormPage.gotoNew();
    await alertFormPage.createAlert({ name: alertName, ...ORIGINAL_DATA });
  });

  test.afterEach(async ({ alertsPage }) => {
    await alertsPage.goto();
    if (await alertsPage.isAlertVisible(alertName)) {
      await alertsPage.deleteAlertByName(alertName);
    }
  });

  test('edit form shows heading and pre-fills all current field values', async ({
    alertsPage,
    alertFormPage,
  }) => {
    await alertsPage.editAlertByName(alertName);
    await expect(alertFormPage.editHeading).toBeVisible();
    await expect(alertFormPage.nameInput).toHaveValue(alertName);
    await expect(alertFormPage.cityInput).toHaveValue(ORIGINAL_DATA.city);
    await expect(alertFormPage.minPriceInput).toHaveValue(ORIGINAL_DATA.minPrice);
    await expect(alertFormPage.maxPriceInput).toHaveValue(ORIGINAL_DATA.maxPrice);
    await expect(alertFormPage.minBedroomsInput).toHaveValue(ORIGINAL_DATA.minBedrooms);
    await expect(alertFormPage.propertyTypeSelect).toHaveValue(ORIGINAL_DATA.propertyType);
  });

  test('saves all updated fields – verified in the list and edit form', async ({
    alertsPage,
    alertFormPage,
  }) => {
    await alertsPage.editAlertByName(alertName);
    await alertFormPage.updateAlert({
      name: alertName,
      city: UPDATED_DATA.city,
      minPrice: UPDATED_DATA.minPrice,
      maxPrice: UPDATED_DATA.maxPrice,
      minBedrooms: UPDATED_DATA.minBedrooms,
      propertyType: UPDATED_DATA.propertyType,
    });

    // Verify list row
    const data = await alertsPage.getAlertData(alertName);
    expect(data.city).toContain(UPDATED_DATA.city);

    // Verify each field persisted – re-open edit form
    await alertsPage.editAlertByName(alertName);
    await expect(alertFormPage.cityInput).toHaveValue(UPDATED_DATA.city);
    await expect(alertFormPage.minPriceInput).toHaveValue(UPDATED_DATA.minPrice);
    await expect(alertFormPage.maxPriceInput).toHaveValue(UPDATED_DATA.maxPrice);
    await expect(alertFormPage.minBedroomsInput).toHaveValue(UPDATED_DATA.minBedrooms);
    await expect(alertFormPage.propertyTypeSelect).toHaveValue(UPDATED_DATA.propertyType);
  });

  test('Cancel link returns to /alerts without saving changes', async ({
    page,
    alertsPage,
    alertFormPage,
  }) => {
    await alertsPage.editAlertByName(alertName);
    await alertFormPage.cityInput.fill('Should Not Save');
    await alertFormPage.cancelLink.click();
    await expect(page).toHaveURL('/alerts');

    const data = await alertsPage.getAlertData(alertName);
    expect(data.city).toContain(ORIGINAL_DATA.city);
  });
});
