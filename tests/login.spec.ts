import { test, expect } from "@playwright/test";
import { AuthPage } from "../pages/auth.page";
import { NavigationPage } from "../pages/navigation.page";
import { readRegisteredUsers } from "../utils/user-storage";

test.afterEach(async ({ page }) => {
  const navigationPage = new NavigationPage(page);
  await navigationPage.logoutIfLoggedIn();
});

test("Verify existing user can successfully login", async ({ page }) => {
  const users = await readRegisteredUsers();
  const user = users[users.length - 1];
  if (!user) {
    throw new Error(
      "No registered users found. Run the successful registration test first.",
    );
  }

  await page.goto("");
  const navigationPage = new NavigationPage(page);
  const authPage = new AuthPage(page);
  await navigationPage.clickLoginLink();
  await authPage.emailInput.fill(user.email);
  await authPage.passwordInput.fill(user.password);
  await authPage.clickLoginButton();

  await expect(navigationPage.getAccountLink(user.email)).toBeVisible();
  await expect(navigationPage.logoutLink).toBeVisible();
});

test("Verify incorrect email and password return a login error", async ({
  page,
}) => {
  await page.goto("");
  const navigationPage = new NavigationPage(page);
  const authPage = new AuthPage(page);
  await navigationPage.clickLoginLink();
  await authPage.emailInput.fill("invalid-user-123456@example.com");
  await authPage.passwordInput.fill("incorrect-password");
  await authPage.clickLoginButton();

  await expect(authPage.loginValidationError).toContainText(
    "Login was unsuccessful. Please correct the errors and try again.",
  );
  await expect(authPage.loginValidationError).toContainText(
    "No customer account found",
  );
});