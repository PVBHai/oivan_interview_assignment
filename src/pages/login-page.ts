import { Locator, Page } from '@playwright/test';
import { CommonPage } from '@pages/common-page';

export interface LoginData {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export class LoginPage extends CommonPage {
  readonly form: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly submitButton: Locator;
  readonly forgotPasswordLink: Locator;
  readonly signUpLink: Locator;

  constructor(page: Page) {
    super(page);
    this.form = page.getByTestId('sign-in-form');
    this.emailInput = page.getByTestId('email');
    this.passwordInput = page.getByTestId('password');
    this.rememberMeCheckbox = page.getByTestId('remember-me');
    this.submitButton = page.getByTestId('submit');
    this.forgotPasswordLink = page.getByRole('link', { name: 'Forgot your password?' });
    this.signUpLink = page.locator('main').getByRole('link', { name: 'Sign up' });
  }

  async goto() {
    await this.page.goto('/users/sign_in');
  }

  async fillForm(data: LoginData) {
    await this.emailInput.fill(data.email);
    await this.passwordInput.fill(data.password);
    if (data.rememberMe) {
      await this.rememberMeCheckbox.check();
    }
  }

  async submit() {
    await this.submitButton.click();
  }

  async login(data: LoginData) {
    await this.fillForm(data);
    await this.submit();
  }

  /** Login and wait for the resulting navigation to complete. */
  async loginAndWait(data: LoginData, expectedUrl = '/') {
    await this.fillForm(data);
    await Promise.all([this.page.waitForURL(expectedUrl), this.submit()]);
  }
}
