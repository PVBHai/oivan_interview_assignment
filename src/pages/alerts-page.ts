import { Locator, Page } from '@playwright/test';
import { CommonPage } from '@pages/common-page';

export interface AlertRow {
  name: string;
  city: string;
  matchCount: string;
  status: string;
}

export class AlertsPage extends CommonPage {
  readonly newAlertButton: Locator;
  readonly alertsTable: Locator;
  readonly alertRows: Locator;

  constructor(page: Page) {
    super(page);
    this.newAlertButton = page.getByTestId('new-alert');
    this.alertsTable = page.getByTestId('alerts-table');
    this.alertRows = page.getByTestId('alert-row');
  }

  async goto() {
    await this.page.goto('/alerts');
  }

  async clickNewAlert() {
    await this.newAlertButton.click();
    await this.page.waitForURL('/alerts/new');
  }

  // Returns a Locator synchronously — Playwright resolves it lazily on first action.
  getAlertRowByName(name: string): Locator {
    return this.alertRows.filter({ has: this.page.getByTestId('alert-name').getByText(name) });
  }

  async getAlertCount(): Promise<number> {
    return this.alertRows.count();
  }

  async deleteAlertByName(name: string) {
    const row = this.getAlertRowByName(name);
    // The delete button uses data-turbo-confirm which calls window.confirm().
    // Playwright auto-dismisses dialogs by default, so we must accept it explicitly.
    this.page.once('dialog', (dialog) => dialog.accept());
    await row.getByTestId('delete-alert').click();
    await this.page.waitForLoadState('networkidle');
  }

  async editAlertByName(name: string) {
    const row = this.getAlertRowByName(name);
    await row.getByTestId('edit-alert').click();
  }

  async unsubscribeAlertByName(name: string) {
    const row = this.getAlertRowByName(name);
    // Click navigates to /alerts/:id/unsubscribe then back to /alerts.
    await Promise.all([
      this.page.waitForURL(/\/alerts\/\d+\/unsubscribe/),
      row.getByTestId('unsubscribe-alert').click(),
    ]);
    await this.page.waitForURL('/alerts');
  }

  async getAlertData(name: string): Promise<AlertRow> {
    const row = this.getAlertRowByName(name);
    return {
      name: ((await row.getByTestId('alert-name').textContent()) ?? '').trim(),
      city: ((await row.getByTestId('alert-city').textContent()) ?? '').trim(),
      matchCount: ((await row.getByTestId('alert-match-count').textContent()) ?? '').trim(),
      status: ((await row.getByTestId('alert-status').textContent()) ?? '').trim(),
    };
  }

  async isAlertVisible(name: string): Promise<boolean> {
    return this.getAlertRowByName(name).isVisible();
  }
}
