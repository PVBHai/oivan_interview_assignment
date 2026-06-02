import { Locator, Page } from '@playwright/test';
import { CommonPage } from '@pages/common-page';

export interface AlertFormData {
  name: string;
  city: string;
  minPrice?: string;
  maxPrice?: string;
  minBedrooms?: string;
  propertyType?: string;
}

export class AlertFormPage extends CommonPage {
  readonly form: Locator;
  readonly nameInput: Locator;
  readonly cityInput: Locator;
  readonly minPriceInput: Locator;
  readonly maxPriceInput: Locator;
  readonly minBedroomsInput: Locator;
  readonly propertyTypeSelect: Locator;
  readonly submitButton: Locator;
  readonly cancelLink: Locator;
  readonly editHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.form = page.getByTestId('alert-form');
    this.nameInput = page.getByTestId('name');
    this.cityInput = page.getByTestId('city');
    this.minPriceInput = page.getByTestId('min-price');
    this.maxPriceInput = page.getByTestId('max-price');
    this.minBedroomsInput = page.getByTestId('min-bedrooms');
    this.propertyTypeSelect = page.getByTestId('property-type');
    this.submitButton = page.getByTestId('submit');
    this.cancelLink = page.getByRole('link', { name: 'Cancel' });
    this.editHeading = page.getByRole('heading', { name: 'Edit property alert' });
  }

  async gotoNew() {
    await this.page.goto('/alerts/new');
  }

  async gotoEdit(alertId: string) {
    await this.page.goto(`/alerts/${alertId}/edit`);
  }

  async fillForm(data: AlertFormData) {
    await this.nameInput.fill(data.name);
    await this.cityInput.fill(data.city);
    if (data.minPrice !== undefined) await this.minPriceInput.fill(data.minPrice);
    if (data.maxPrice !== undefined) await this.maxPriceInput.fill(data.maxPrice);
    if (data.minBedrooms !== undefined) await this.minBedroomsInput.fill(data.minBedrooms);
    if (data.propertyType !== undefined) await this.propertyTypeSelect.selectOption(data.propertyType);
  }

  async submit() {
    await this.submitButton.click();
  }

  async createAlert(data: AlertFormData) {
    await this.fillForm(data);
    await this.submit();
    await this.page.waitForURL('/alerts');
  }

  async updateAlert(data: AlertFormData) {
    await this.fillForm(data);
    await this.submit();
    await this.page.waitForURL('/alerts');
  }
}
