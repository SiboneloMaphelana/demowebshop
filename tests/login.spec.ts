import { test, expect } from "@playwright/test";
import { AuthPage } from "../pages/auth.page";
import { readRegisteredUsers } from "../utils/user-storage";

test("Verify existing user can successfully login", async ({ page }) => {
  const users = await readRegisteredUsers();
  const user = users[users.length - 1];
  if (!user) {
    throw new Error(
      "No registered users found. Run the successful registration test first.",
    );
  }

  await page.goto("");
  const authPage = new AuthPage(page);
  await authPage.loginLink.click();
  await authPage.emailInput.fill(user.email);
  await authPage.passwordInput.fill(user.password);
  await authPage.loginButton.click();

  await expect(
    page.getByRole("link", { name: user.email, exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Log out" })).toBeVisible();
});

test("Verify incorrect email and password return a login error", async ({
  page,
}) => {
  await page.goto("");
  const authPage = new AuthPage(page);
  await authPage.loginLink.click();
  await authPage.emailInput.fill("invalid-user-123456@example.com");
  await authPage.passwordInput.fill("incorrect-password");
  await authPage.loginButton.click();

  await expect(page.locator(".validation-summary-errors")).toContainText(
    "Login was unsuccessful. Please correct the errors and try again.",
  );
  await expect(page.locator(".validation-summary-errors")).toContainText(
    "No customer account found",
  );
});