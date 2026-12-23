import { expect, test } from "@playwright/test";
import { CatalogPage } from "../../pages/catalog.page";
import { ProductPage } from "../../pages/product.page";
import {
  ProductTestCase,
  readProductTestData,
} from "../../utils/user-storage";

async function getScenario(id: string): Promise<ProductTestCase> {
  const scenarios = await readProductTestData();
  const scenario = scenarios.find((entry) => entry.id === id);
  if (!scenario) {
    throw new Error(`Product test data does not contain scenario ${id}`);
  }
  return scenario;
}

test("PROD-001 - View product catalogue", async ({ page }) => {
  const scenario = await getScenario("PROD-001");
  const catalogPage = new CatalogPage(page);

  await catalogPage.open(scenario.categoryPath);

  await expect(catalogPage.productCards.first()).toBeVisible();
  await expect(
    catalogPage.getProductCard(scenario.expectedProductName),
  ).toBeVisible();
});

test("PROD-002 - Open a product", async ({ page }) => {
  const scenario = await getScenario("PROD-002");
  const productPage = new ProductPage(page);

  await productPage.open(scenario.productPath);

  await expect(productPage.name).toHaveText(scenario.expectedProductName);
  await expect(productPage.overview).toBeVisible();
  await expect(productPage.price).toHaveText(scenario.expectedPrice);
  await expect(productPage.availability).toContainText(
    scenario.expectedAvailability,
  );
});

test("PROD-003 - Verify product name", async ({ page }) => {
  const scenario = await getScenario("PROD-003");
  const productPage = new ProductPage(page);

  await productPage.open(scenario.productPath);

  await expect(productPage.name).toHaveText(scenario.expectedProductName);
});

test("PROD-004 - Verify product price", async ({ page }) => {
  const scenario = await getScenario("PROD-004");
  const productPage = new ProductPage(page);

  await productPage.open(scenario.productPath);

  await expect(productPage.price).toHaveText(scenario.expectedPrice);
});

test("PROD-005 - Verify product image", async ({ page }) => {
  const scenario = await getScenario("PROD-005");
  const productPage = new ProductPage(page);

  await productPage.open(scenario.productPath);

  await expect(productPage.image).toBeVisible();
  await expect(productPage.image).toHaveAttribute(
    "src",
    scenario.expectedImageSrc,
  );
  await expect
    .poll(() =>
      productPage.image.evaluate((image) => (image as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
});

test("PROD-006 - View unavailable/out-of-stock product", async ({ page }) => {
  const scenario = await getScenario("PROD-006");
  const productPage = new ProductPage(page);

  await productPage.open(scenario.productPath);

  await expect(productPage.name).toHaveText(scenario.expectedProductName);
  await expect(productPage.availability).toContainText(
    scenario.expectedAvailability,
  );
});

test("PROD-007 - Navigate between catalogue pages", async ({ page }) => {
  const scenario = await getScenario("PROD-007");
  const catalogPage = new CatalogPage(page);

  await catalogPage.open(scenario.categoryPath);
  await expect(
    catalogPage.getProductCard(scenario.pageOneProductName),
  ).toBeVisible();
  await expect(
    catalogPage.getProductCard(scenario.pageTwoProductName),
  ).toHaveCount(0);

  await catalogPage.openNextPage();

  await expect(page).toHaveURL(
    (url) => `${url.pathname}${url.search}` === scenario.pageTwoPath,
  );
  await expect(
    catalogPage.getProductCard(scenario.pageTwoProductName),
  ).toBeVisible();
  await expect(
    catalogPage.getProductCard(scenario.pageOneProductName),
  ).toHaveCount(0);
});
