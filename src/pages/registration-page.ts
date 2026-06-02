import { Locator, Page } from '@playwright/test';
import { CommonPage } from '@pages/common-page';

export interface RegistrationData {
  name: string;
  email: string;
  password: string;
  passwordConfirmation?: string;
}

export class RegistrationPage extends CommonPage {
  readonly form: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly passwordConfirmationInput: Locator;
  readonly submitButton: Locator;
  readonly mainContent: Locator;
  readonly logInLink: Locator;

  constructor(page: Page) {
    super(page);
    this.form = page.getByTestId('sign-up-form');
    this.nameInput = page.getByTestId('name');
    this.emailInput = page.getByTestId('email');
    this.passwordInput = page.getByTestId('password');
    this.passwordConfirmationInput = page.getByTestId('password-confirmation');
    this.submitButton = page.getByTestId('submit');
    this.mainContent = page.locator('main');
    this.logInLink = page.getByRole('link', { name: 'Log in' });
  }

  async goto() {
    await this.page.goto('/users/sign_up');
  }

  async fillForm(data: RegistrationData) {
    await this.nameInput.fill(data.name);
    await this.emailInput.fill(data.email);
    await this.passwordInput.fill(data.password);
    await this.passwordConfirmationInput.fill(data.passwordConfirmation ?? data.password);
  }

  async submit() {
    await this.submitButton.click();
  }

  async register(data: RegistrationData) {
    await this.fillForm(data);
    await this.submit();
  }
}
