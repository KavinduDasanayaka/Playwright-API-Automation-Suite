import { test, expect } from '@playwright/test';
import customerData from '../test-data/Customer.js';
import { LoginPage } from '../pages/LoginPage.js';
import { InventoryPage } from '../pages/InventoryPage.js';
import { CartPage } from '../pages/CartPage.js';
import { CheckoutPage } from '../pages/CheckoutPage.js';

const BASE_URL = process.env.BASE_URL;
const VALID_USERNAME = process.env.VALID_USERNAME;
const VALID_PASSWORD = process.env.VALID_PASSWORD;

test.describe('Checkout Functionality Tests', () => {
  let checkoutPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    checkoutPage = new CheckoutPage(page);

    await loginPage.open(BASE_URL);
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await page.waitForURL(`${BASE_URL}/inventory.html`);

    await inventoryPage.addProduct('sauce-labs-backpack');
    await inventoryPage.addProduct('sauce-labs-bike-light');
    await inventoryPage.addProduct('sauce-labs-bolt-t-shirt');
    await inventoryPage.addProduct('sauce-labs-fleece-jacket');
    await inventoryPage.openCart();
    await cartPage.checkout();
  });

  test('TC_13 - Validate Checkout Overview information UI', async ({ page }) => {
    const customer = customerData.validCustomer;
    await checkoutPage.fillInformation(customer);
    await checkoutPage.continue();
    await page.waitForURL(`${BASE_URL}/checkout-step-two.html`);

    await expect(checkoutPage.itemNames.first()).toBeVisible();
    const itemCount = await checkoutPage.itemNames.count();
    expect(itemCount).toBeGreaterThan(0);

    await expect(checkoutPage.paymentInfoLabel).toBeVisible();
    await expect(checkoutPage.paymentInfoValue).toBeVisible();
    await expect(checkoutPage.shippingInfoLabel).toBeVisible();
    await expect(checkoutPage.shippingInfoValue).toBeVisible();
    await expect(checkoutPage.totalInfoLabel).toBeVisible();
    await expect(checkoutPage.subtotalLabel).toBeVisible();
    await expect(checkoutPage.taxLabel).toBeVisible();
    await expect(checkoutPage.totalLabel).toBeVisible();
  });

  test('TC_12 - Check Your Information form validation with empty values', async ({ page }) => {
    await checkoutPage.continue();

    await expect(checkoutPage.errorMessage).toBeVisible();
    await expect(checkoutPage.errorMessage).toContainText('Error: First Name is required');
    await expect(page).toHaveURL(`${BASE_URL}/checkout-step-one.html`);
  });

  test('TC_14 - Validate final total calculation', async ({ page }) => {
    const customer = customerData.validCustomer;
    await checkoutPage.fillInformation(customer);
    await checkoutPage.continue();
    await page.waitForURL(`${BASE_URL}/checkout-step-two.html`);

    const subtotalText = await checkoutPage.subtotalLabel.textContent();
    const subtotalMatch = subtotalText.match(/\$[\d.]+/);
    const subtotal = parseFloat(subtotalMatch[0].substring(1));

    const taxText = await checkoutPage.taxLabel.textContent();
    const taxMatch = taxText.match(/\$[\d.]+/);
    const tax = parseFloat(taxMatch[0].substring(1));

    const totalText = await checkoutPage.totalLabel.textContent();
    const totalMatch = totalText.match(/\$[\d.]+/);
    const total = parseFloat(totalMatch[0].substring(1));

    const expectedTotal = Math.round((subtotal + tax) * 100) / 100;
    expect(total).toBe(expectedTotal);

    await expect(checkoutPage.totalLabel).toBeVisible();
    await expect(checkoutPage.totalLabel).toContainText('Total:');
  });
});
