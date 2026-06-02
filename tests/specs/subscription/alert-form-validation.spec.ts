import { test, expect } from '@fixtures/subscription-fixtures';
import { randomAlertName } from '@utils/random.utils';

// All optional field values used when filling "everything except the field under test"
const VALID_OPTIONAL = {
  minPrice: '500000',
  maxPrice: '5000000',
  minBedrooms: '2',
  propertyType: 'apartment',
};

test.describe('Alert form – Field validation (blank, negative, boundary)', () => {
  let testAlertName: string;

  test.beforeEach(async ({ alertFormPage }) => {
    testAlertName = randomAlertName();
    await alertFormPage.gotoNew();
    // Provide valid required fields; each test adjusts only what it needs to test
    await alertFormPage.nameInput.fill(testAlertName);
    await alertFormPage.cityInput.fill('Hanoi');
  });

  // Cleanup any alert accidentally created by a failing validation test
  test.afterEach(async ({ alertsPage }) => {
    await alertsPage.goto();
    if (await alertsPage.isAlertVisible(testAlertName)) {
      await alertsPage.deleteAlertByName(testAlertName);
    }
  });

  // ── Required fields blank – each field individually (Scenario Outline) ─────────

  // Each test fills all OTHER fields to isolate the blank field under test.
  const requiredBlankCases = [
    {
      field: 'name',
      clear: async (f: any) => {
        await f.nameInput.fill('');
        await f.minPriceInput.fill(VALID_OPTIONAL.minPrice);
        await f.maxPriceInput.fill(VALID_OPTIONAL.maxPrice);
        await f.minBedroomsInput.fill(VALID_OPTIONAL.minBedrooms);
        await f.propertyTypeSelect.selectOption(VALID_OPTIONAL.propertyType);
      },
    },
    {
      field: 'city',
      clear: async (f: any) => {
        await f.cityInput.fill('');
        await f.minPriceInput.fill(VALID_OPTIONAL.minPrice);
        await f.maxPriceInput.fill(VALID_OPTIONAL.maxPrice);
        await f.minBedroomsInput.fill(VALID_OPTIONAL.minBedrooms);
        await f.propertyTypeSelect.selectOption(VALID_OPTIONAL.propertyType);
      },
    },
  ];

  for (const { field, clear } of requiredBlankCases) {
    test(`prevents creation with blank ${field} (required field)`, async ({ page, alertFormPage }) => {
      await clear(alertFormPage);
      await alertFormPage.submit();
      await expect(page).toHaveURL('/alerts/new');
    });
  }

  // ── Optional fields blank – each field individually (Scenario Outline) ─────────

  // Each test fills all OTHER optional fields and leaves the one under test blank.
  // All should be ACCEPTED (optional fields).
  const optionalBlankCases = [
    {
      field: 'min price',
      fillOthers: async (f: any) => {
        await f.maxPriceInput.fill(VALID_OPTIONAL.maxPrice);
        await f.minBedroomsInput.fill(VALID_OPTIONAL.minBedrooms);
        await f.propertyTypeSelect.selectOption(VALID_OPTIONAL.propertyType);
      },
    },
    {
      field: 'max price',
      fillOthers: async (f: any) => {
        await f.minPriceInput.fill(VALID_OPTIONAL.minPrice);
        await f.minBedroomsInput.fill(VALID_OPTIONAL.minBedrooms);
        await f.propertyTypeSelect.selectOption(VALID_OPTIONAL.propertyType);
      },
    },
    {
      field: 'min bedrooms',
      fillOthers: async (f: any) => {
        await f.minPriceInput.fill(VALID_OPTIONAL.minPrice);
        await f.maxPriceInput.fill(VALID_OPTIONAL.maxPrice);
        await f.propertyTypeSelect.selectOption(VALID_OPTIONAL.propertyType);
      },
    },
    {
      field: 'property type (defaults to Any)',
      fillOthers: async (f: any) => {
        await f.minPriceInput.fill(VALID_OPTIONAL.minPrice);
        await f.maxPriceInput.fill(VALID_OPTIONAL.maxPrice);
        await f.minBedroomsInput.fill(VALID_OPTIONAL.minBedrooms);
        // property type left at default "Any" — no selection needed
      },
    },
  ];

  for (const { field, fillOthers } of optionalBlankCases) {
    test(`accepts creation with blank ${field} (optional field)`, async ({ page, alertFormPage }) => {
      await fillOthers(alertFormPage);
      await alertFormPage.submit();
      await expect(page).toHaveURL('/alerts');
    });
  }

  // ── Combinations of blank fields ───────────────────────────────────────────────

  test('accepts creation with ALL optional fields blank (name + city only)', async ({
    page,
    alertFormPage,
  }) => {
    // beforeEach fills name + city; optional fields left blank
    await alertFormPage.submit();
    await expect(page).toHaveURL('/alerts');
  });

  const blankCombinationCases = [
    {
      scenario: 'name + city both blank, all optionals filled',
      clear: async (f: any) => {
        await f.nameInput.fill('');
        await f.cityInput.fill('');
        await f.minPriceInput.fill(VALID_OPTIONAL.minPrice);
        await f.maxPriceInput.fill(VALID_OPTIONAL.maxPrice);
        await f.minBedroomsInput.fill(VALID_OPTIONAL.minBedrooms);
        await f.propertyTypeSelect.selectOption(VALID_OPTIONAL.propertyType);
      },
    },
    {
      scenario: 'name blank + all optional fields blank',
      clear: async (f: any) => {
        await f.nameInput.fill('');
        // city remains valid from beforeEach
      },
    },
    {
      scenario: 'city blank + all optional fields blank',
      clear: async (f: any) => {
        await f.cityInput.fill('');
        // name remains valid from beforeEach
      },
    },
    {
      scenario: 'all fields blank',
      clear: async (f: any) => {
        await f.nameInput.fill('');
        await f.cityInput.fill('');
      },
    },
  ];

  for (const { scenario, clear } of blankCombinationCases) {
    test(`prevents creation with ${scenario}`, async ({ page, alertFormPage }) => {
      await clear(alertFormPage);
      await alertFormPage.submit();
      await expect(page).toHaveURL('/alerts/new');
    });
  }

  // ── Negative values in numeric fields (Scenario Outline) ──────────────────────

  const negativeCases = [
    { field: 'min price',    fill: (f: any) => f.minPriceInput.fill('-1000') },
    { field: 'max price',    fill: (f: any) => f.maxPriceInput.fill('-1000') },
    { field: 'min bedrooms', fill: (f: any) => f.minBedroomsInput.fill('-1') },
  ];

  for (const { field, fill } of negativeCases) {
    test(`rejects negative ${field}`, async ({ page, alertFormPage }) => {
      await fill(alertFormPage);
      await alertFormPage.submit();
      await expect(page).toHaveURL('/alerts/new');
    });
  }

  // ── Min price > Max price – must show a validation error ───────────────────────

  // BUG-006: min > max is accepted without a validation error
  test.fail('min price greater than max price shows error and prevents creation', async ({
    page,
    alertFormPage,
  }) => {
    await alertFormPage.minPriceInput.fill('5000000');
    await alertFormPage.maxPriceInput.fill('100000');
    await alertFormPage.submit();
    await expect(page).toHaveURL('/alerts/new');
    await expect(alertFormPage.errorSummary).toBeVisible();
  });

  test('equal min price and max price is accepted (boundary edge case)', async ({
    page,
    alertFormPage,
  }) => {
    await alertFormPage.minPriceInput.fill('1000000');
    await alertFormPage.maxPriceInput.fill('1000000');
    await alertFormPage.submit();
    await expect(page).not.toHaveURL(/\/(500|error)/);
  });

  // ── Float values ───────────────────────────────────────────────────────────────

  const floatPriceCases = [
    { field: 'min price (100.5)', fill: (f: any) => f.minPriceInput.fill('100.5') },
    { field: 'max price (100.5)', fill: (f: any) => f.maxPriceInput.fill('100.5') },
  ];

  for (const { field, fill } of floatPriceCases) {
    test(`float ${field} – handled without crash`, async ({ page, alertFormPage }) => {
      await fill(alertFormPage);
      await alertFormPage.submit();
      await expect(page).not.toHaveURL(/\/(500|error)/);
    });
  }

  test('rejects float min bedrooms (1.5) – bedrooms must be a whole number', async ({
    page,
    alertFormPage,
  }) => {
    await alertFormPage.minBedroomsInput.fill('1.5');
    await alertFormPage.submit();
    await expect(page).toHaveURL('/alerts/new');
  });

  // ── Zero values (edge: "no minimum filter") ────────────────────────────────────

  const zeroCases = [
    { field: 'min price',    fill: (f: any) => f.minPriceInput.fill('0')    },
    { field: 'max price',    fill: (f: any) => f.maxPriceInput.fill('0')    },
    { field: 'min bedrooms', fill: (f: any) => f.minBedroomsInput.fill('0') },
  ];

  for (const { field, fill } of zeroCases) {
    test(`zero ${field} is accepted`, async ({ page, alertFormPage }) => {
      await fill(alertFormPage);
      await alertFormPage.submit();
      await expect(page).not.toHaveURL(/\/(500|error)/);
    });
  }

  // ── Text in number fields (bypass HTML5 type validation) ──────────────────────

  const textInNumberCases = [
    { field: 'min price',    selector: 'min-price',    get: (f: any) => f.minPriceInput    },
    { field: 'max price',    selector: 'max-price',    get: (f: any) => f.maxPriceInput    },
    { field: 'min bedrooms', selector: 'min-bedrooms', get: (f: any) => f.minBedroomsInput },
  ];

  for (const { field, selector, get } of textInNumberCases) {
    test(`rejects text value in ${field} field`, async ({ page, alertFormPage }) => {
      await page.evaluate((sel) => {
        const el = document.querySelector(`[data-test="${sel}"]`) as HTMLInputElement;
        if (el) el.type = 'text';
      }, selector);
      await get(alertFormPage).fill('abc');
      await alertFormPage.submit();
      await expect(page).toHaveURL('/alerts/new');
    });
  }
});
