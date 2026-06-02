import { Page } from '@playwright/test';

export class MailService {
  constructor(private readonly page: Page) {}

  /**
   * Extracts the href from the first letter that matches the given subject and recipient.
   * Navigates directly to that letter's /rich page (one iframe, no click needed).
   */
  private async getLetterRichUrl(subject: string, recipient: string): Promise<string> {
    await this.page.goto('/letter_opener');
    const link = this.page
      .locator('li')
      .filter({ hasText: subject })
      .filter({ hasText: recipient })
      .first()
      .locator('a')
      .first();
    const href = await link.getAttribute('href');
    if (!href) throw new Error(`Letter not found — subject: "${subject}", to: "${recipient}"`);
    return href;
  }

  /**
   * Navigates directly to a /rich letter URL and returns the href of a named link inside
   * the single iframe rendered by letter_opener_web.
   */
  private async getLinkFromLetter(richUrl: string, linkName: string): Promise<string> {
    await this.page.goto(richUrl);
    const frame = this.page.frameLocator('iframe').first();
    const href = await frame.getByRole('link', { name: linkName }).getAttribute('href');
    if (!href) throw new Error(`Link "${linkName}" not found in letter at ${richUrl}`);
    return href;
  }

  async getConfirmationUrl(email: string): Promise<string> {
    const richUrl = await this.getLetterRichUrl('Confirmation instructions', email);
    return this.getLinkFromLetter(richUrl, 'Confirm my account');
  }

  async getAlertSetupEmailUrl(email: string): Promise<string> {
    const richUrl = await this.getLetterRichUrl('Your EstateFinder alert is set up', email);
    return this.getLinkFromLetter(richUrl, 'Unsubscribe from this alert');
  }

  /**
   * Returns the unsubscribe URL from the most recently received alert setup email.
   * Relies on letter_opener listing letters newest-first. Use when the exact recipient
   * is not needed — most reliable when tests run sequentially.
   */
  async getLatestAlertSetupEmailUrl(): Promise<string> {
    await this.page.goto('/letter_opener');
    const link = this.page
      .locator('li')
      .filter({ hasText: 'Your EstateFinder alert is set up' })
      .first()
      .locator('a')
      .first();
    const href = await link.getAttribute('href');
    if (!href) throw new Error('Alert setup email not found');
    return this.getLinkFromLetter(href, 'Unsubscribe from this alert');
  }

  async hasConfirmationEmail(email: string): Promise<boolean> {
    await this.page.goto('/letter_opener');
    return this.page
      .locator('li')
      .filter({ hasText: 'Confirmation instructions' })
      .filter({ hasText: email })
      .first()
      .isVisible();
  }

  async hasAlertEmail(email: string): Promise<boolean> {
    await this.page.goto('/letter_opener');
    return this.page
      .locator('li')
      .filter({ hasText: 'Your EstateFinder alert is set up' })
      .filter({ hasText: email })
      .first()
      .isVisible();
  }
}
