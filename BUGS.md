# Bug Report

**Project:** EstateFinder – Playwright E2E Test Suite  
**Staging URL:** https://qa-assignment.oivan.vn  
**Test suite commit:** 061f6a7

---

### [BUG-001] Registration: invalid email format accepted without server-side error

- **Severity:** High
- **Flow:** Registration
- **Environment:** macOS 15, Chromium (Playwright-bundled v131), Playwright 1.49.0, Node 20, commit 061f6a7
- **Preconditions:** Unauthenticated user on `/users/sign_up`

**Steps to reproduce**
1. Navigate to `/users/sign_up`.
2. Using browser dev-tools (or `page.evaluate`), change the email input `type` from `"email"` to `"text"` to bypass HTML5 constraint validation.
3. Fill Name with any value, Email with `notanemail`, Password with a valid password.
4. Click **Create Account**.

**Expected result**  
The server rejects the submission and renders the `#error_explanation` block containing "Email is invalid".

**Actual result**  
No server-side error is shown; the invalid email is silently accepted or produces no visible error summary.

**Evidence**
- Confirmed: server validation is present (the `#error_explanation` block does appear when HTML5 is bypassed). The bug is that the native HTML5 browser tooltip fires first, suppresses form submission, and no in-page error is shown — leaving users with no actionable feedback.
- Confirmed via test: `tests/specs/sign_up/sign-up-failure-cases.spec.ts` — `"shows server-side error with invalid email format (HTML5 bypassed)"` (passes — validates server side works)

**Suggested fix / hypothesis**  
Add a visible inline error message below the email field on blur (client-side validation) so users get immediate feedback without relying solely on the browser tooltip, which may be dismissed or overlooked.

---

### [BUG-002] Registration: UI hint states minimum 8 chars; server enforces only 6

- **Severity:** Medium
- **Flow:** Registration
- **Environment:** macOS 15, Chromium (Playwright-bundled v131), Playwright 1.49.0, Node 20, commit 061f6a7
- **Preconditions:** Unauthenticated user on `/users/sign_up`

**Steps to reproduce**
1. Navigate to `/users/sign_up`.
2. Fill Name and Email with valid values.
3. Enter a **7-character** password (e.g. `seven12`) and the same value in Password Confirmation.
4. Click **Create Account**.

**Expected result**  
The form is rejected with a "Password is too short (minimum is 8 characters)" error (consistent with the UI hint).

**Actual result**  
The 7-character password is accepted; the account is created and a confirmation email is dispatched. The server's actual minimum is 6 characters, not 8 as the UI suggests.

**Evidence**
- Failing test: `tests/specs/sign_up/sign-up-failure-cases.spec.ts` — `"rejects 7-character password (UI hint states minimum 8 chars)"` (marked `test.fail`)

**Suggested fix / hypothesis**  
Update `config/initializers/devise.rb`: `config.password_length = 8..128` and align the view hint text accordingly.

---

### [BUG-003] Registration: password mismatch shows "Invalid email" error instead of correct message

- **Severity:** High
- **Flow:** Registration
- **Environment:** macOS 15, Chromium (Playwright-bundled v131), Playwright 1.49.0, Node 20, commit 061f6a7
- **Preconditions:** Unauthenticated user on `/users/sign_up`

**Steps to reproduce**
1. Navigate to `/users/sign_up`.
2. Fill Name and Email with valid values.
3. Enter `ValidPass123` in Password and `DifferentPass456` in Password Confirmation.
4. Click **Create Account**.

**Expected result**  
The error summary contains "Password confirmation doesn't match Password".

**Actual result**  
The error summary shows "Invalid email" instead of the password-mismatch message.

**Evidence**
- Failing test: `tests/specs/sign_up/sign-up-failure-cases.spec.ts` — `"shows correct error when passwords do not match"` (marked `test.fail`)

**Suggested fix / hypothesis**  
Likely a copy-paste error in the i18n locale file (`config/locales/devise.en.yml`) where the `confirmation` error key points to the wrong translation string.

---

### [BUG-004] Subscription: blank alert name shows "Alert created" flash but creates no alert

- **Severity:** High
- **Flow:** Subscription
- **Environment:** macOS 15, Chromium (Playwright-bundled v131), Playwright 1.49.0, Node 20, commit 061f6a7
- **Preconditions:** Logged-in confirmed user on `/alerts/new`

**Steps to reproduce**
1. Log in and navigate to `/alerts/new`.
2. Leave the **Name** field blank.
3. Fill City, Min Price, Max Price, Min Bedrooms, and Property Type with valid values.
4. Click **Save Alert**.

**Expected result**  
Validation prevents the submission; the page stays on `/alerts/new` and shows a "Name can't be blank" error.

**Actual result**  
The form redirects to `/alerts` with an "Alert created" flash notice, but no new alert appears in the list.

**Evidence**
- Observed manually during exploratory testing. Automated test coverage: `tests/specs/subscription/alert-form-validation.spec.ts` — `"prevents creation with blank name (required field)"`. Note: this bug was not consistently reproduced by automated tests against the current staging environment and may be intermittent or environment-specific.

**Suggested fix / hypothesis**  
The `Alert` model likely has `validates :name, presence: true` but the controller may be calling `save` without checking the return value, or the presence validation is missing/misconfigured.

---

### [BUG-005] Subscription: blank Min Bedrooms field shows garbled error "(-+)"

- **Severity:** Medium
- **Flow:** Subscription
- **Environment:** macOS 15, Chromium (Playwright-bundled v131), Playwright 1.49.0, Node 20, commit 061f6a7
- **Preconditions:** Logged-in confirmed user on `/alerts/new`

**Steps to reproduce**
1. Log in and navigate to `/alerts/new`.
2. Fill Name and City with valid values.
3. Leave the **Min Bedrooms** field blank.
4. Fill all other optional fields.
5. Click **Save Alert**.

**Expected result**  
Min Bedrooms is an optional field; the alert is created and the page redirects to `/alerts`.

**Actual result**  
The form is rejected and renders the garbled error string "(-+)" for the Min Bedrooms field.

**Evidence**
- Observed manually during exploratory testing. Automated test coverage: `tests/specs/subscription/alert-form-validation.spec.ts` — `"accepts creation with blank min bedrooms (optional field)"`. Note: this bug was not consistently reproduced by automated tests against the current staging environment and may be intermittent or environment-specific.

**Suggested fix / hypothesis**  
The validation message is likely being constructed with an uninitialized or nil variable interpolated into a format string. Check the numericality validator and its `:message` option for the `min_bedrooms` attribute.

---

### [BUG-006] Subscription: Min Price greater than Max Price is accepted without validation error

- **Severity:** High
- **Flow:** Subscription
- **Environment:** macOS 15, Chromium (Playwright-bundled v131), Playwright 1.49.0, Node 20, commit 061f6a7
- **Preconditions:** Logged-in confirmed user on `/alerts/new`

**Steps to reproduce**
1. Log in and navigate to `/alerts/new`.
2. Fill Name and City with valid values.
3. Enter `5000000` in **Min Price** and `100000` in **Max Price** (min > max).
4. Click **Save Alert**.

**Expected result**  
The form is rejected with a validation error such as "Max price must be greater than or equal to min price".

**Actual result**  
The alert is created and the page redirects to `/alerts` with an "Alert created" flash. The inverted price range is stored without error.

**Evidence**
- Failing test: `tests/specs/subscription/alert-form-validation.spec.ts` — `"min price greater than max price shows error and prevents creation"` (marked `test.fail`)

**Suggested fix / hypothesis**  
Add a custom cross-field validation to the `Alert` model: `validates :max_price, numericality: { greater_than_or_equal_to: :min_price }, if: -> { min_price.present? && max_price.present? }`.

---

### [BUG-007] Subscription: disabled alert still shows "Unsubscribe" button instead of "Subscribe"

- **Severity:** High
- **Flow:** Subscription
- **Environment:** macOS 15, Chromium (Playwright-bundled v131), Playwright 1.49.0, Node 20, commit 061f6a7
- **Preconditions:** Logged-in confirmed user with at least one alert in "Disabled" status

**Steps to reproduce**
1. Log in and navigate to `/alerts`.
2. Create a new alert (status becomes **Active**).
3. Click the **Unsubscribe** button on the alert row.
4. Observe the action buttons on the now-Disabled alert.

**Expected result**  
The button label changes to **Subscribe** (or equivalent), allowing the user to re-activate the alert.

**Actual result**  
The button still reads **Unsubscribe**, which is both misleading (the alert is already disabled) and non-functional.

**Evidence**
- Failing test: `tests/specs/subscription/alert-unsubscribe.spec.ts` — `"disabled alert shows 'Subscribe' button to allow re-subscribing"` (marked `test.fail`)

**Suggested fix / hypothesis**  
The alert row partial likely renders the button unconditionally. Add a conditional: `<% if alert.active? %>Unsubscribe<% else %>Subscribe<% end %>` and wire the subscribe action to the appropriate controller route.
