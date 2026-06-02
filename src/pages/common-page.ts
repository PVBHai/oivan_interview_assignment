import { expect, Locator, Page } from '@playwright/test';

export class CommonPage {
  readonly flashAlert: Locator;
  readonly errorSummary: Locator;

  constructor(protected readonly page: Page) {
    // The app uses two different data-test values for flash messages depending on the page:
    // 'flash-alert' on sign-in/sign-up pages, 'flash-notice' on the alerts list page (BUG-008)
    this.flashAlert = page.locator('[data-test="flash-alert"], [data-test="flash-notice"]');
    this.errorSummary = page.locator('#error_explanation');
  }

  async goto(path = '/') {
    await this.page.goto(path);
  }

  async getFlashText(): Promise<string> {
    return (await this.flashAlert.textContent()) ?? '';
  }

  async getErrorMessages(): Promise<string[]> {
    const items = this.errorSummary.locator('li');
    const count = await items.count();
    const messages: string[] = [];
    for (let i = 0; i < count; i++) {
      messages.push((await items.nth(i).textContent()) ?? '');
    }
    return messages;
  }

  async hasError(): Promise<boolean> {
    return this.errorSummary.isVisible();
  }

  async waitForUrl(path: string | RegExp): Promise<void> {
    await expect(this.page).toHaveURL(path);
  }

  async waitForTitle(title: string): Promise<void> {
    await expect(this.page).toHaveTitle(title);
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }
}
