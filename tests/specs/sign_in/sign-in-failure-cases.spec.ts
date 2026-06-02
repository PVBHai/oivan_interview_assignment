import { test, expect } from '@fixtures/fixtures';

const DEMO_EMAIL = 'demo@example.com';
const DEMO_PASSWORD = 'password123';
const INVALID_CREDENTIALS_MSG = 'Invalid Email or password.';

test.describe('Sign in page – Authentication (failure cases)', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  // ── Scenario Outline: server rejects invalid credentials ──────────────────────
  const invalidCredentialCases = [
    { scenario: 'correct email but wrong password',  email: DEMO_EMAIL,                  password: '!@#$%^&*()'  },
    { scenario: 'unknown email',                     email: 'nonexistent@example.com',   password: DEMO_PASSWORD    },
    { scenario: 'both email and password wrong',     email: 'wrong@example.com',         password: 'wrongpassword'  },
  ];

  for (const { scenario, email, password } of invalidCredentialCases) {
    test(`shows "${INVALID_CREDENTIALS_MSG}" with ${scenario}`, async ({ page, loginPage }) => {
      await loginPage.login({ email, password });
      await expect(page).toHaveURL('/users/sign_in');
      await expect(loginPage.flashAlert).toBeVisible();
      await expect(loginPage.flashAlert).toContainText(INVALID_CREDENTIALS_MSG);
    });
  }

  // ── Scenario Outline: injection payloads (bypass HTML5 email type) ────────────
  const injectionCases = [
    { scenario: 'SQL injection in email', email: "' OR '1'='1'; --"       },
    { scenario: 'XSS payload in email',  email: '<script>alert(1)</script>' },
  ];

  for (const { scenario, email } of injectionCases) {
    test(`shows "${INVALID_CREDENTIALS_MSG}" with ${scenario}`, async ({ page, loginPage }) => {
      await page.evaluate(() => {
        const el = document.querySelector('[data-test="email"]') as HTMLInputElement;
        if (el) el.type = 'text';
      });
      await loginPage.emailInput.fill(email);
      await loginPage.passwordInput.fill(DEMO_PASSWORD);
      await loginPage.submit();
      await expect(page).toHaveURL('/users/sign_in');
      await expect(loginPage.flashAlert).toBeVisible();
      await expect(loginPage.flashAlert).toContainText(INVALID_CREDENTIALS_MSG);
    });
  }

  // ── Scenario Outline: browser validation blocks submission before server ───────
  const browserValidationCases = [
    { scenario: 'blank email',          emailValue: undefined,       passwordValue: DEMO_PASSWORD },
    { scenario: 'blank password',       emailValue: DEMO_EMAIL,      passwordValue: undefined     },
  ];

  for (const { scenario, emailValue, passwordValue } of browserValidationCases) {
    test(`prevents submission with ${scenario}`, async ({ page, loginPage }) => {
      if (emailValue)   await loginPage.emailInput.fill(emailValue);
      if (passwordValue) await loginPage.passwordInput.fill(passwordValue);
      await loginPage.submit();
      await expect(page).toHaveURL('/users/sign_in');
    });
  }

  // ── Repeated failed attempts ───────────────────────────────────────────────
  test('shows error consistently across repeated failed login attempts', async ({
    page,
    loginPage,
  }) => {
    for (let i = 0; i < 3; i++) {
      await loginPage.login({ email: 'wrong@example.com', password: 'wrongpassword' });
      await expect(page).toHaveURL('/users/sign_in');
      await expect(loginPage.flashAlert).toContainText(INVALID_CREDENTIALS_MSG);
    }
  });
});
