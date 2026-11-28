# SauceDemo Playwright Automation - Project Guide

## 1. Project Overview

This project is a JavaScript-based Playwright browser automation suite for
[SauceDemo](https://www.saucedemo.com).

The current tests cover:

- Successful login
- Failed login with invalid credentials
- Login validation with empty fields
- Checkout information validation
- Checkout overview information
- Subtotal, tax, and total validation

Although the repository name contains `API-Automation`, the current
implementation is UI/browser automation. It does not currently use Playwright
API request methods such as `request.get()` or `request.post()`.

## 2. Project Structure

```text
saucedemo-qa-automation-playwright/
|-- .env                         # Local environment variables; create this file
|-- package.json                 # Dependencies and npm metadata
|-- package-lock.json            # Locked dependency versions
|-- playwright.config.js         # Global Playwright configuration
|-- pages/
|   |-- LoginPage.js             # Login page actions and locators
|   |-- InventoryPage.js         # Product and cart actions
|   |-- CartPage.js              # Cart actions
|   `-- CheckoutPage.js          # Checkout actions and locators
|-- tests/
|   |-- login.spec.js            # Login test cases
|   `-- checkout.spec.js         # Checkout test cases
|-- test-data/
|   `-- Customer.js              # Checkout test data
|-- PROJECT_GUIDE.md             # This guide
`-- playwright-report/           # Generated after test execution
```

## 3. Prerequisites

Install the following:

- Node.js
- npm
- A terminal such as PowerShell

The project dependencies are declared in
[`package.json`](./package.json):

- `@playwright/test`
- `dotenv`

## 4. Installation and Configuration

Open PowerShell and move to the project directory:

```powershell
cd "C:\Users\User\Desktop\Revise Projkt\Playwright-API-Automation-Suite\Playwright-API-Automation-Suite\saucedemo-qa-automation-playwright"
```

Install the npm dependencies:

```powershell
npm install
```

Install the Playwright browser binaries:

```powershell
npx playwright install
```

Create a file named `.env` in the project root:

```env
BASE_URL=https://www.saucedemo.com
VALID_USERNAME=standard_user
VALID_PASSWORD=secret_sauce
INVALID_USERNAME=invalid_user
INVALID_PASSWORD=invalid_password
```

The `.env` file is local configuration and should not be committed if it
contains sensitive values.

## 5. Running the Tests

Run all tests:

```powershell
npx playwright test
```

Run only the login tests:

```powershell
npx playwright test tests/login.spec.js
```

Run only the checkout tests:

```powershell
npx playwright test tests/checkout.spec.js
```

Run tests in Playwright UI mode:

```powershell
npx playwright test --ui
```

List discovered tests without running them:

```powershell
npx playwright test --list
```

Open the generated HTML report:

```powershell
npx playwright show-report
```

## 6. Global Configuration Flow

The execution starts with
[`playwright.config.js`](./playwright.config.js).

### Configuration lines and purpose

```js
// @ts-check
```

Enables editor type checking for this JavaScript file.

```js
import { defineConfig, devices } from '@playwright/test';
```

Imports Playwright configuration helpers and predefined device settings.

```js
import dotenv from 'dotenv';
import path from 'path';
```

Imports the environment-variable loader and Node.js path utility.

```js
dotenv.config({ path: path.resolve(__dirname, '.env') });
```

Loads the root `.env` file and makes its values available through
`process.env`.

```js
export default defineConfig({
  testDir: './tests',
```

Exports the Playwright configuration and tells Playwright to search for tests
inside the `tests` directory.

```js
fullyParallel: false,
workers: 1,
```

Runs tests sequentially with one worker rather than executing test files in
parallel.

```js
reporter: 'html',
```

Generates an HTML test report.

```js
use: {
  baseURL: process.env.BASE_URL,
  headless: false,
  screenshot: 'only-on-failure',
  screenshotPath: 'screenshots',
  video: 'off',
},
```

These settings are shared by all tests:

- `baseURL` reads the application URL from `.env`.
- `headless: false` displays the browser while tests run.
- Screenshots are captured only for failed tests.
- Video recording is disabled.

```js
projects: [
  {
    name: 'chromium',
    use: { ...devices['Desktop Chrome'] },
  },
],
```

Runs the suite in Chromium using Playwright's Desktop Chrome settings.

## 7. Complete Runtime Flow

When this command is executed:

```powershell
npx playwright test
```

Playwright follows this sequence:

```text
Read package.json
    |
Load playwright.config.js
    |
Load values from .env
    |
Configure Chromium
    |
Search the tests directory
    |
Discover login.spec.js and checkout.spec.js
    |
Create isolated browser context/page for each test
    |
Run beforeEach setup
    |
Run the test actions and assertions
    |
Capture failure screenshots if required
    |
Generate the HTML report
```

The six current test cases are:

1. `TC_01` - Valid login
2. `TC_02` - Invalid login
3. `TC_03` - Empty login
4. `TC_13` - Checkout overview information
5. `TC_12` - Empty checkout form validation
6. `TC_14` - Final total calculation

## 8. Login Test Flow

The login tests are in
[`tests/login.spec.js`](./tests/login.spec.js).

### Imports and environment values

```js
import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
dotenv.config();
```

Imports Playwright's test and assertion functions, then loads `.env`.

```js
const BASE_URL = process.env.BASE_URL;
const VALID_USERNAME = process.env.VALID_USERNAME;
const VALID_PASSWORD = process.env.VALID_PASSWORD;
const INVALID_USERNAME = process.env.INVALID_USERNAME;
const INVALID_PASSWORD = process.env.INVALID_PASSWORD;
```

Reads the configured URL and credentials.

### Shared `beforeEach` hook

```js
test.beforeEach(async ({ page }) => {
  await page.goto(BASE_URL);
});
```

This runs before every login test and opens the SauceDemo login page. Since
there are three login tests, the hook runs three times.

### `TC_01` - Valid login

```text
Open login page
    |
Fill valid username
    |
Fill valid password
    |
Click Login
    |
Verify /inventory.html URL
    |
Verify Products heading
```

The test uses:

- `[data-test="username"]`
- `[data-test="password"]`
- `[data-test="login-button"]`
- `[data-test="secondary-header"]`

### `TC_02` - Invalid login

```text
Open login page
    |
Fill invalid username and password
    |
Click Login
    |
Verify error is visible
    |
Verify invalid-credentials message
    |
Verify the URL remains the login URL
```

### `TC_03` - Empty login

```text
Open login page
    |
Click Login without entering values
    |
Verify error is visible
    |
Verify "Username is required"
    |
Verify the URL remains the login URL
```

## 9. Checkout Test Flow

The checkout tests are in
[`tests/checkout.spec.js`](./tests/checkout.spec.js).

### Imported customer data

```js
import customerData from '../test-data/Customer.js';
```

Imports the test data from
[`test-data/Customer.js`](./test-data/Customer.js).

That file exports:

```js
{
  validCustomer: {
    firstName: 'Syura',
    lastName: 'Chalana',
    postalCode: 'Postal1'
  }
}
```

### Shared checkout `beforeEach` hook

The checkout setup runs before each checkout test:

```text
Open login page
    |
Fill valid username and password
    |
Click Login
    |
Wait for inventory.html
    |
Add Sauce Labs Backpack
    |
Add Sauce Labs Bike Light
    |
Add Sauce Labs Bolt T-Shirt
    |
Add Sauce Labs Fleece Jacket
    |
Open shopping cart
    |
Click Checkout
    |
Arrive at checkout-step-one.html
```

This setup runs separately for `TC_13`, `TC_12`, and `TC_14`. The tests do not
share the cart or browser state.

### `TC_13` - Checkout overview

The test fills the customer information, clicks Continue, and waits for
`checkout-step-two.html`.

It verifies:

- At least one product is displayed.
- Payment information is visible.
- Shipping information is visible.
- Subtotal is visible.
- Tax is visible.
- Total is visible.

### `TC_12` - Empty checkout form

The test clicks Continue without filling the form, then verifies:

- An error is visible.
- The error contains `Error: First Name is required`.
- The user remains on `checkout-step-one.html`.

### `TC_14` - Total calculation

The test:

1. Fills the checkout information.
2. Opens the checkout overview.
3. Reads the subtotal text.
4. Reads the tax text.
5. Reads the total text.
6. Extracts dollar values with a regular expression.
7. Converts the values to numbers with `parseFloat`.
8. Calculates `subtotal + tax`.
9. Rounds the result to two decimal places.
10. Compares the calculated value with the displayed total.

For example:

```js
const expectedTotal = Math.round((subtotal + tax) * 100) / 100;
expect(total).toBe(expectedTotal);
```

## 10. Playwright Concepts Used

### `page`

`page` represents a browser tab.

Examples:

```js
await page.goto(url);
await page.fill(selector, value);
await page.click(selector);
```

### `locator`

A locator identifies an element in the page:

```js
page.locator('[data-test="error"]')
```

### `await`

`await` ensures that Playwright waits for an operation to finish before
executing the next line.

### `expect`

`expect` verifies the actual result:

```js
await expect(page).toHaveURL(expectedUrl);
await expect(locator).toBeVisible();
await expect(locator).toContainText('Products');
```

### `beforeEach`

Runs setup before every test in the current `describe` block.

## 11. Is This Project Using Page Object Model?

### Short answer

**Yes. The project uses the Page Object Model (POM).**

Each page object centralizes its page's selectors and actions:

- `LoginPage`: opens the login page, enters credentials, and exposes login errors.
- `InventoryPage`: adds products and opens the cart.
- `CartPage`: proceeds to checkout.
- `CheckoutPage`: fills customer information and exposes checkout details.

The test files create these page objects using Playwright's `page` fixture,
then call methods such as `loginPage.login()` and
`checkoutPage.fillInformation()`.

## 12. What Page Object Model Means

Page Object Model is a design pattern where each important application page
has a class containing:

- Locators for that page
- Actions a user can perform on that page
- Optional page-specific assertions

For example:

```text
pages/
|-- LoginPage.js
|-- InventoryPage.js
|-- CartPage.js
`-- CheckoutPage.js
```

The tests then describe business behavior instead of repeating CSS selectors.

### Example POM-style test

```js
const loginPage = new LoginPage(page);

await loginPage.open(BASE_URL);
await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
await expect(page).toHaveURL(`${BASE_URL}/inventory.html`);
```

## 13. POM Implementation

| Area | Implementation |
|---|---|---|
| Selectors | Centralized in page classes |
| Login actions | `LoginPage.login()` |
| Checkout actions | `CheckoutPage` methods |
| Test readability | Business-readable page-object calls |
| Test data | Kept separate in `Customer.js` |
| Page classes | `LoginPage`, `InventoryPage`, `CartPage`, `CheckoutPage` |

## 14. POM Structure

The project uses this page-object structure:

```text
saucedemo-qa-automation-playwright/
|-- pages/
|   |-- LoginPage.js
|   |-- InventoryPage.js
|   |-- CartPage.js
|   `-- CheckoutPage.js
|-- tests/
|   |-- login.spec.js
|   `-- checkout.spec.js
`-- test-data/
    `-- Customer.js
```

Possible responsibilities:

- `LoginPage`: open login page, enter credentials, click Login, read errors.
- `InventoryPage`: add products and open the cart.
- `CartPage`: proceed to Checkout.
- `CheckoutPage`: fill customer information, continue, and verify totals.

## 15. Final Summary

The current execution is:

```text
Playwright configuration
    |
Environment variables
    |
Chromium browser
    |
Login and checkout page objects
    |
Login tests and checkout tests
    |
Assertions
    |
HTML report
```

The project is a UI automation suite that uses POM to keep selectors and page
actions in page classes while keeping test cases focused on their scenarios.
Tests run sequentially with a single worker.
