import { test, expect } from "@playwright/test";
import { AuthPage } from "../../pages/auth.page";
import { NavigationPage } from "../../pages/navigation.page";
import {
  readLoginTestData,
  readRegisteredUsers,
  REGISTERED_EMAIL_PLACEHOLDER,
  REGISTERED_PASSWORD_PLACEHOLDER,
} from "../../utils/user-storage";

const loginFailureMessage =
  "Login was unsuccessful. Please correct the errors and try again.";

async function getLatestRegisteredUser() { 
  const users = await readRegisteredUsers();
  const user = users[users.length - 1];
  if (!user) {
    throw new Error(
      "No registered users found. Run the successful registration test first.",
    );
  }
  return user;
}

test.afterEach(async ({ page }) => {
  const navigationPage = new NavigationPage(page);
  await navigationPage.logoutIfLoggedIn();
});

test("LOG001 - Verify existing user can successfully login", async ({ page }) => {
  const user = await getLatestRegisteredUser();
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

test("LOG002 - Verify login errors for invalid or empty credentials", async ({
  page,
}) => {
  const user = await getLatestRegisteredUser();
  const scenarios = await readLoginTestData();
  const navigationPage = new NavigationPage(page);
  const authPage = new AuthPage(page);

  for (const scenario of scenarios) {
    await test.step(scenario.name, async () => {
      const email =
        scenario.email === REGISTERED_EMAIL_PLACEHOLDER
          ? user.email
          : scenario.email;
      const password =
        scenario.password === REGISTERED_PASSWORD_PLACEHOLDER
          ? user.password
          : scenario.password;

      await page.goto("");
      await navigationPage.clickLoginLink();
      await authPage.emailInput.fill(email);
      await authPage.passwordInput.fill(password);
      await authPage.clickLoginButton();

      await expect(authPage.loginValidationError).toContainText(
        loginFailureMessage,
      );
    });
  }
});