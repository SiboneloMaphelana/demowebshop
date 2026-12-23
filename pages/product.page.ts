import { Locator, Page } from "@playwright/test";

export class ProductPage {
  readonly page: Page;
  readonly name: Locator;
  readonly price: Locator;
  readonly image: Locator;
  readonly availability: Locator;
  readonly overview: Locator;

  constructor(page: Page) {
    this.page = page;
    this.name = page.locator("h1");
    this.overview = page.locator(".overview");
    this.price = this.overview.locator(".product-price span");
    this.image = page.locator(".gallery .picture img");
    this.availability = page.locator(".stock");
  }

  async open(path: string): Promise<void> {
    await this.page.goto(path);
  }
}
