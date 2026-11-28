export class InventoryPage {
  constructor(page) {
    this.page = page;
    this.productsHeading = page.locator('[data-test="secondary-header"]');
    this.shoppingCartLink = page.locator('[data-test="shopping-cart-link"]');
  }

  async addProduct(productId) {
    await this.page.locator(`[data-test="add-to-cart-${productId}"]`).click();
  }

  async openCart() {
    await this.shoppingCartLink.click();
  }
}
