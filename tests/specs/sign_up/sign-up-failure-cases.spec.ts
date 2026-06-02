import { test, expect } from '@fixtures/fixtures';
import { randomEmail } from '@utils/random.utils';

const DEMO_EMAIL = 'demo@example.com';
const VALID_PASSWORD = 'ValidPass123';

test.describe('Sign up page – Registration (failure cases)', () => {
  test.beforeEach(async ({ registrationPage }) => {
    await registrationPage.goto();
  });

  // ── Single-field errors ──────────────────────────────────────────────────────

  test('shows error when email is already registered', async ({ registrationPage }) => {
    await registrationPage.register({
      name: 'Demo User',
      email: DEMO_EMAIL,
      password: VALID_PASSWORD,
    });
    await expect(registrationPage.errorSummary).toBeVisible();
    const messages = await registrationPage.getErrorMessages();
    expect(messages.some((m) => m.includes('Email has already been taken'))).toBeTruthy();
  });

  test('shows error when password is too short (< 6 characters)', async ({
    registrationPage,
  }) => {
    await registrationPage.register({
      name: 'Test User',
      email: randomEmail(),
      password: 'short', // 5 characters — below even the server's 6-char minimum
    });
    await expect(registrationPage.errorSummary).toBeVisible();
    const messages = await registrationPage.getErrorMessages();
    expect(messages.some((m) => m.toLowerCase().includes('password') && m.includes('too short'))).toBeTruthy();
  });

  // BUG-002: UI hint states minimum 8 chars but server only enforces 6.
  // A 7-char password should be rejected per the UI hint but the server accepts it.
  test.fail('rejects 7-character password (UI hint states minimum 8 chars)', async ({
    page,
    registrationPage,
  }) => {
    await registrationPage.register({
      name: 'Test User',
      email: randomEmail(),
      password: 'seven12', // 7 characters — above server minimum (6) but below UI hint (8)
    });
    await expect(registrationPage.errorSummary).toBeVisible();
    const messages = await registrationPage.getErrorMessages();
    expect(messages.some((m) => m.toLowerCase().includes('password') && m.includes('too short'))).toBeTruthy();
  });

  // BUG-003: passwords-do-not-match shows "Invalid email" error instead of the correct message.
  test.fail('shows correct error when passwords do not match', async ({ registrationPage }) => {
    await registrationPage.register({
      name: 'Test User',
      email: randomEmail(),
      password: VALID_PASSWORD,
      passwordConfirmation: 'DifferentPass456',
    });
    await expect(registrationPage.errorSummary).toBeVisible();
    const messages = await registrationPage.getErrorMessages();
    expect(messages.some((m) => m.includes("Password confirmation doesn't match Password"))).toBeTruthy();
  });

  // BUG-001 context: server DOES validate email format when HTML5 is bypassed — the bug is that
  // the UI shows no inline field-level error (only the error summary block appears).
  test('shows server-side error with invalid email format (HTML5 bypassed)', async ({
    page,
    registrationPage,
  }) => {
    // Bypass HTML5 type=email validation so the form actually reaches the server
    await page.evaluate(() => {
      const el = document.querySelector('[data-test="email"]') as HTMLInputElement;
      if (el) el.type = 'text';
    });
    await registrationPage.register({
      name: 'Test User',
      email: 'notanemail',
      password: VALID_PASSWORD,
    });
    await expect(registrationPage.errorSummary).toBeVisible();
    const messages = await registrationPage.getErrorMessages();
    expect(messages.some((m) => m.includes('Email is invalid'))).toBeTruthy();
  });

  // ── Multiple errors at the same time ────────────────────────────────────────

  test('shows multiple errors: already-registered email + short password', async ({
    registrationPage,
  }) => {
    await registrationPage.register({
      name: 'Demo User',
      email: DEMO_EMAIL,   // already taken
      password: 'short',   // too short
    });
    await expect(registrationPage.errorSummary).toBeVisible();
    const messages = await registrationPage.getErrorMessages();
    expect(messages.length).toBeGreaterThanOrEqual(2);
    expect(messages.some((m) => m.includes('Email has already been taken'))).toBeTruthy();
    expect(messages.some((m) => m.toLowerCase().includes('password') && m.includes('too short'))).toBeTruthy();
  });

  // ── HTML5 browser-level validation ──────────────────────────────────────────

  test('prevents submission with blank name (HTML5 / server validation)', async ({
    page,
    registrationPage,
  }) => {
    await registrationPage.emailInput.fill(randomEmail());
    await registrationPage.passwordInput.fill(VALID_PASSWORD);
    await registrationPage.passwordConfirmationInput.fill(VALID_PASSWORD);
    await registrationPage.submit();
    const isStillOnSignUp = page.url().includes('/users/sign_up');
    const hasError = await registrationPage.hasError();
    expect(isStillOnSignUp || hasError).toBeTruthy();
  });

  test('prevents submission with blank email', async ({
    page,
    registrationPage,
  }) => {
    await registrationPage.nameInput.fill('Test User');
    await registrationPage.passwordInput.fill(VALID_PASSWORD);
    await registrationPage.passwordConfirmationInput.fill(VALID_PASSWORD);
    await registrationPage.submit();
    await expect(page).toHaveURL('/users/sign_up');
  });

  test('prevents submission with blank password', async ({
    page,
    registrationPage,
  }) => {
    await registrationPage.nameInput.fill('Test User');
    await registrationPage.emailInput.fill(randomEmail());
    await registrationPage.passwordConfirmationInput.fill(VALID_PASSWORD);
    await registrationPage.submit();
    await expect(page).toHaveURL('/users/sign_up');
  });

  // ── Security ─────────────────────────────────────────────────────────────────

  test('handles special characters in name without crashing', async ({ page, registrationPage }) => {
    await registrationPage.register({
      name: '<b>Bold</b> & "quoted" \'apostrophe\'',
      email: randomEmail(),
      password: VALID_PASSWORD,
    });
    await expect(page).not.toHaveURL(/\/(500|error)/);
  });

  test('handles XSS payload in name without executing script', async ({ page, registrationPage }) => {
    let dialogFired = false;
    page.on('dialog', () => { dialogFired = true; });
    await registrationPage.register({
      name: '<script>alert("xss")</script>',
      email: randomEmail(),
      password: VALID_PASSWORD,
    });
    expect(dialogFired).toBe(false);
  });
});
