import { Locator, Page } from "@playwright/test";

export class CatalogPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly productCards: Locator;
  readonly nextPageLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.locator("h1");
    this.productCards = page.locator(".product-item");
    this.nextPageLink = page.getByRole("link", { name: "Next", exact: true });
  }

  async open(path: string): Promise<void> {
    await this.page.goto(path);
  }

  getProductCard(name: string): Locator {
    return this.productCards.filter({
      has: this.page.getByRole("link", { name, exact: true }),
    });
  }

  async openNextPage(): Promise<void> {
    await this.nextPageLink.click();
  }
}
