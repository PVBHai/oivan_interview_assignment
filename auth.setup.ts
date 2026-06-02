import { test as setup } from '@playwright/test';
import path from 'path';

const authFile = path.join(__dirname, 'playwright/.auth/state.json');

setup('authenticate as demo user', async ({ page }) => {
  await page.goto('/users/sign_in');
  await page.getByTestId('email').fill(process.env.DEMO_EMAIL ?? 'demo@example.com');
  await page.getByTestId('password').fill(process.env.DEMO_PASSWORD ?? 'password123');
  await page.getByTestId('submit').click();

  await page.waitForURL('/');
  await page.waitForSelector('[data-test="current-user-email"]');

  await page.context().storageState({ path: authFile });
});
