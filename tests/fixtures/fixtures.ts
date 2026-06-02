import { test as base } from '@playwright/test';
import { RegistrationPage } from '@pages/registration-page';
import { LoginPage } from '@pages/login-page';
import { ForgotPasswordPage } from '@pages/forgot-password-page';
import { AlertsPage } from '@pages/alerts-page';
import { AlertFormPage } from '@pages/alert-form-page';
import { NavBar } from '@pages/nav-bar';
import { MailService } from '@services/mail.service';

type PageFixtures = {
  registrationPage: RegistrationPage;
  loginPage: LoginPage;
  forgotPasswordPage: ForgotPasswordPage;
  alertsPage: AlertsPage;
  alertFormPage: AlertFormPage;
  navBar: NavBar;
  mailService: MailService;
};

export const test = base.extend<PageFixtures>({
  registrationPage: async ({ page }, use) => {
    await use(new RegistrationPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  forgotPasswordPage: async ({ page }, use) => {
    await use(new ForgotPasswordPage(page));
  },
  alertsPage: async ({ page }, use) => {
    await use(new AlertsPage(page));
  },
  alertFormPage: async ({ page }, use) => {
    await use(new AlertFormPage(page));
  },
  navBar: async ({ page }, use) => {
    await use(new NavBar(page));
  },
  mailService: async ({ page }, use) => {
    await use(new MailService(page));
  },
});

export { expect } from '@playwright/test';
