import { Locator, Page } from '@playwright/test';

export class NavBar {
  readonly brand: Locator;
  readonly navListings: Locator;
  readonly navSignIn: Locator;
  readonly navSignUp: Locator;
  readonly navAlerts: Locator;
  readonly currentUserEmail: Locator;
  readonly signOut: Locator;

  constructor(private readonly page: Page) {
    this.brand = page.getByTestId('brand');
    this.navListings = page.getByTestId('nav-listings');
    this.navSignIn = page.getByTestId('nav-sign-in');
    this.navSignUp = page.getByTestId('nav-sign-up');
    this.navAlerts = page.getByTestId('nav-alerts');
    this.currentUserEmail = page.getByTestId('current-user-email');
    this.signOut = page.getByTestId('sign-out');
  }

  async clickBrand() {
    await this.brand.click();
  }

  async clickSignOut() {
    await this.signOut.click();
    await this.page.waitForURL('/');
  }

  async clickSignIn() {
    await this.navSignIn.click();
  }

  async clickSignUp() {
    await this.navSignUp.click();
  }

  async clickAlerts() {
    await this.navAlerts.click();
  }

  async isAuthenticated(): Promise<boolean> {
    return this.currentUserEmail.isVisible();
  }

  async getUserEmail(): Promise<string> {
    return (await this.currentUserEmail.textContent()) ?? '';
  }
}
