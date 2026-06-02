import { Locator, Page } from '@playwright/test';
import { CommonPage } from '@pages/common-page';

export class ForgotPasswordPage extends CommonPage {
  readonly emailInput: Locator;
  readonly submitButton: Locator;
  readonly logInLink: Locator;
  readonly signUpLink: Locator;
  readonly resendConfirmationLink: Locator;

  constructor(page: Page) {
    super(page);
    // Forgot-password form has no data-test attributes (standard Devise form)
    this.emailInput = page.locator('#user_email');
    this.submitButton = page.getByRole('button', { name: 'Send me reset password instructions' });
    this.logInLink = page.locator('main').getByRole('link', { name: 'Log in' });
    this.signUpLink = page.locator('main').getByRole('link', { name: 'Sign up' });
    this.resendConfirmationLink = page.getByRole('link', { name: "Didn't receive confirmation instructions?" });
  }

  async goto() {
    await this.page.goto('/users/password/new');
  }

  async submit() {
    await this.submitButton.click();
  }

  async requestReset(email: string) {
    await this.emailInput.fill(email);
    await this.submit();
  }
}
