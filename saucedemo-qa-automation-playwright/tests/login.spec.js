import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { InventoryPage } from '../pages/InventoryPage.js';

const BASE_URL = process.env.BASE_URL;
const VALID_USERNAME = process.env.VALID_USERNAME;
const VALID_PASSWORD = process.env.VALID_PASSWORD;
const INVALID_USERNAME = process.env.INVALID_USERNAME;
const INVALID_PASSWORD = process.env.INVALID_PASSWORD;

test.describe('Login Functionality Tests', () => {
  let loginPage;
  let inventoryPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    await loginPage.open(BASE_URL);
  });

  test('TC_01 - Check login with correct username and password', async ({ page }) => {
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);

    await expect(page).toHaveURL(`${BASE_URL}/inventory.html`);
    await expect(inventoryPage.productsHeading).toContainText('Products');
  });

  test('TC_02 - Check login with incorrect username and password', async ({ page }) => {
    await loginPage.login(INVALID_USERNAME, INVALID_PASSWORD);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(
      'Epic sadface: Username and password do not match any user in this service'
    );
    await expect(page).toHaveURL(`${BASE_URL}`);
  });

  test('TC_03 - Check login with empty username and password', async ({ page }) => {
    await loginPage.submit();

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Epic sadface: Username is required');
    await expect(page).toHaveURL(`${BASE_URL}`);
  });
});
