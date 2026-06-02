import { test, expect } from '@fixtures/subscription-fixtures';

test.describe('Alert form – UI elements', () => {
  test.beforeEach(async ({ alertFormPage }) => {
    await alertFormPage.gotoNew();
  });

  test('page title is "New alert"', async ({ page }) => {
    await expect(page).toHaveTitle('New alert');
  });

  test('alert form is visible', async ({ alertFormPage }) => {
    await expect(alertFormPage.form).toBeVisible();
  });

  test('name field is visible and editable', async ({ alertFormPage }) => {
    await expect(alertFormPage.nameInput).toBeVisible();
    await expect(alertFormPage.nameInput).toBeEditable();
  });

  test('city field is visible and editable', async ({ alertFormPage }) => {
    await expect(alertFormPage.cityInput).toBeVisible();
    await expect(alertFormPage.cityInput).toBeEditable();
  });

  test('min price field is visible, editable and accepts numbers', async ({ alertFormPage }) => {
    await expect(alertFormPage.minPriceInput).toBeVisible();
    await expect(alertFormPage.minPriceInput).toBeEditable();
    await alertFormPage.minPriceInput.fill('100000');
    await expect(alertFormPage.minPriceInput).toHaveValue('100000');
  });

  test('max price field is visible, editable and accepts numbers', async ({ alertFormPage }) => {
    await expect(alertFormPage.maxPriceInput).toBeVisible();
    await expect(alertFormPage.maxPriceInput).toBeEditable();
    await alertFormPage.maxPriceInput.fill('9000000');
    await expect(alertFormPage.maxPriceInput).toHaveValue('9000000');
  });

  test('min bedrooms field is visible, editable and accepts numbers', async ({ alertFormPage }) => {
    await expect(alertFormPage.minBedroomsInput).toBeVisible();
    await expect(alertFormPage.minBedroomsInput).toBeEditable();
    await alertFormPage.minBedroomsInput.fill('3');
    await expect(alertFormPage.minBedroomsInput).toHaveValue('3');
  });

  test('property type dropdown is visible with all expected options', async ({
    alertFormPage,
    page,
  }) => {
    await expect(alertFormPage.propertyTypeSelect).toBeVisible();
    const options = await page.evaluate(() =>
      Array.from(
        (document.querySelector('[data-test="property-type"]') as HTMLSelectElement).options,
      ).map((o) => ({ value: o.value, text: o.text })),
    );
    const texts = options.map((o) => o.text);
    expect(texts).toContain('Any');
    expect(texts).toContain('Apartment');
    expect(texts).toContain('House');
    expect(texts).toContain('Villa');
    expect(texts).toContain('Townhouse');
    expect(texts).toContain('Studio');
  });

  test('each property type option can be selected', async ({ alertFormPage }) => {
    for (const type of ['apartment', 'house', 'villa', 'townhouse', 'studio', '']) {
      await alertFormPage.propertyTypeSelect.selectOption(type);
      await expect(alertFormPage.propertyTypeSelect).toHaveValue(type);
    }
  });

  test('submit button is visible and enabled', async ({ alertFormPage }) => {
    await expect(alertFormPage.submitButton).toBeVisible();
    await expect(alertFormPage.submitButton).toBeEnabled();
  });

  test('Cancel link is visible', async ({ alertFormPage }) => {
    await expect(alertFormPage.cancelLink).toBeVisible();
  });
});
