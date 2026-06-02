# Trade-offs & What I Would Do Next

## What I did not do well

**Test design**
Tests are written one flow at a time without a clear test plan behind them. There is no coverage matrix mapping features to test cases, so it is hard to tell what is covered and what is missing. Some tests overlap and repeat the same checks, while other areas have no coverage at all.

**Boundary value testing**
Most validation tests only check the obvious happy path and one or two error cases. I did not systematically test boundary values — for example, the exact character limits on name and city fields, the minimum and maximum allowed price, or what happens at exactly the edge (e.g. a password of exactly 6 or 8 characters). Without these, bugs near the edges of valid input can slip through.

**Test data**
Test data is generated randomly (random email, random alert name) but not designed with intent. There is no set of fixed, meaningful test data that covers different user types, locales, or edge-case strings (empty, very long, special characters, unicode). Random data makes failures harder to reproduce and harder to diagnose.

**Abstraction of steps and methods**
A lot of repeated logic lives directly inside test files — filling forms, checking nav state, reading flash messages. These should be pulled into page object methods or shared helper functions so that when the UI changes only one place needs updating. Right now a small UI change can break many tests at once and require changes in many files.

**Performance**
Tests always drive the browser end-to-end even for setup steps that do not need it. For example, creating an alert before an edit or delete test goes through the full UI form. An API call or a direct database seed would be faster and would reduce test run time significantly as the suite grows.

**Multiple environments**
The suite is hardcoded to a single staging URL via `.env`. There is no way to run the same tests against a local dev server, a different staging slot, or production without manually editing the env file. Environment switching should be a command-line flag so the same suite can validate any deployment.

---

## What I would do next

1. **Write a test plan first** — List all features and create a matrix of test cases (positive, negative, boundary) before writing any code. This makes coverage visible and avoids overlap.

2. **Add boundary value tests** — For every field with a length or numeric limit, test exactly at the limit, one below, and one above (e.g. passwords of 5, 6, 7, 8 characters).

3. **Use fixed, curated test data** — Replace random generation with a small set of intentional data fixtures that cover normal, edge, and invalid cases. Keep random data only where uniqueness is required (e.g. email addresses).

4. **Move repeated steps into page objects** — Any action done in more than two tests (fill form, read flash, check nav) belongs in a page object method, not in the test body.

5. **Replace UI setup with API calls** — Seed required data (existing alert, confirmed user) via API before tests that only need to verify read or delete behaviour. Reserve full UI flows for tests that are specifically testing the creation experience.

6. **Support multiple environments via CLI** — Accept a `--project` env argument or a `BASE_URL` override so the same test run can target local, staging, or production without editing any files.
