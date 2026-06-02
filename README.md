# EstateFinder – Playwright Test Automation

End-to-end test suite for [https://qa-assignment.oivan.vn](https://qa-assignment.oivan.vn), covering authentication flows and property-alert subscription management.

---

## Prerequisites

- Node.js ≥ 18
- npm

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Install Playwright browsers
npx playwright install chromium

# 3. Create environment file
cp .env.example .env
```

`.env` values:

| Variable | Default |
|---|---|
| `BASE_URL` | `https://qa-assignment.oivan.vn` |
| `DEMO_EMAIL` | `demo@example.com` |
| `DEMO_PASSWORD` | `password123` |

---

## Running Tests

```bash
# All tests (no auth state)
npx playwright test --project chromium

# All tests (with saved auth state)
npx playwright test --project chromium-auth

# Specific flow
npx playwright test tests/specs/sign_in --project chromium
npx playwright test tests/specs/subscription --project chromium-auth

# Open HTML report
npx playwright show-report report/playwright-report
```

> **Note:** `chromium-auth` runs the auth setup step first (saves session to `playwright/.auth/state.json`) and also performs login in `beforeEach` for subscription tests — so it works with either project.

---

## Test Coverage

### `un_authenticated/` — Unauthenticated access
- Accessible pages (listing, sign in, sign up, letter opener, forgot password)
- Restricted pages redirect to sign in (`/alerts`, `/alerts/new`)
- Nav bar shows correct links when not logged in

### `sign_in/` — Sign in flow
- UI elements (form fields, checkbox, links)
- Navigation (all links and nav items)
- Happy path (valid login, nav state after login)
- Failure cases — parameterised with `for` loops:
  - Invalid credentials, unknown email, special characters, SQL injection, XSS
  - Browser validation: blank email/password, invalid format

### `sign_up/` — Sign up flow
- UI elements (all form fields, links)
- Navigation
- Happy path (register → confirm email via letter opener → login)
- Failure cases: duplicate email, short password, password mismatch *(known bugs documented)*
- Multiple simultaneous errors

### `forgot_password/` — Forgot password flow
- UI elements (heading, email field, submit button, navigation links)
- Navigation (all nav bar and in-form links)
- Reset request: registered email (success notice), unregistered email (same notice — no enumeration), blank email, invalid format

### `subscription/` — Property alerts *(requires authentication)*
- **Dashboard:** page elements, nav state, alert row fields
- **Alert form:** all input fields, property type options, validation
- **Create:** field persistence verified via edit form pre-fill, confirmation email
- **Edit:** pre-fill verification, full field update
- **Delete:** removal and count decrement
- **Unsubscribe:** via dashboard button and via email link
- **Validation (boundary conditions):**
  - Blank required/optional fields (individually and in combination)
  - Negative values in numeric fields
  - Min price > max price
  - Float values, zero values, text in number fields

---

## Project Structure

```
src/
  pages/          # Page Object Models
  services/       # MailService (letter_opener integration)
  utils/          # Test data generators (randomEmail, randomAlertName, …)
tests/
  fixtures/       # Custom Playwright fixtures
  specs/
    un_authenticated/
    sign_in/
    sign_up/
    forgot_password/
    subscription/
auth.setup.ts     # Saves auth session for chromium-auth project
playwright.config.ts
```

---

## Trade-offs & Next Steps

See [`TRADEOFFS.md`](./TRADEOFFS.md) for design decisions made during the assignment and what I would tackle with more time.

---

## Known Bugs

See [`BUGS.md`](./BUGS.md) for full reproduction steps.

| ID | Area | Severity | Summary | test.fail marker |
|---|---|---|---|---|
| BUG-001 | Registration | High | Invalid email format shows no server-side error when HTML5 is bypassed | `sign-up-failure-cases.spec.ts` |
| BUG-002 | Registration | Medium | UI hint says minimum 8 chars; server enforces only 6 | `sign-up-failure-cases.spec.ts` |
| BUG-003 | Registration | High | Password mismatch shows "Invalid email" instead of correct message | `sign-up-failure-cases.spec.ts` |
| BUG-004 | Subscription | High | Blank alert name shows "Alert created" flash but no alert is created | `alert-form-validation.spec.ts` |
| BUG-005 | Subscription | Medium | Blank Min Bedrooms shows garbled error "(-+)" | `alert-form-validation.spec.ts` |
| BUG-006 | Subscription | High | Min price > Max price is accepted without a validation error | `alert-form-validation.spec.ts` |
| BUG-007 | Subscription | High | Disabled alert still shows "Unsubscribe" button instead of "Subscribe" | `alert-unsubscribe.spec.ts` |
| BUG-009 | Security | Critical | `/letter_opener` is publicly accessible — all user emails readable without auth | `non-login-accessible-pages.spec.ts` |
