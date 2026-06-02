import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env') });

const BASE_URL = process.env.BASE_URL ?? 'https://qa-assignment.oivan.vn';

export default defineConfig({
  testDir: '.',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 2,
  timeout: 60_000,
  reporter: [
    ['html', { outputFolder: 'report/playwright-report', open: 'never' }],
    ['junit', { outputFile: 'report/junit.xml' }],
    ['list'],
  ],
  use: {
    baseURL: BASE_URL,
    testIdAttribute: 'data-test',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
    headless: true,
  },
  outputDir: 'test-results',
  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      // Unauthenticated flows only — no stored auth state
      testMatch: /specs\/(sign_in|sign_up|un_authenticated|forgot_password)\/.*\.spec\.ts/,
    },
    {
      name: 'chromium-auth',
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/state.json',
      },
      dependencies: ['setup'],
      // Authenticated flows only — requires stored auth state from the setup project
      testMatch: /specs\/subscription\/.*\.spec\.ts/,
    },
  ],
});
