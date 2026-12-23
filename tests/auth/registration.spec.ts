import { test, expect } from "@playwright/test";
import { AuthPage } from "../../pages/auth.page";
import { NavigationPage } from "../../pages/navigation.page";
import { faker } from "@faker-js/faker";
import {
  readRegisteredUsers,
  saveRegisteredUser,
} from "../../utils/user-storage";

test.afterEach(async ({ page }) => {
  const navigationPage = new NavigationPage(page);
  await navigationPage.logoutIfLoggedIn();
});

test("REG001 - Verify successful user registration", async ({ page }) => {
  const personalInfo = {
    firstName: faker.person.fullName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email(),
    password: faker.internet.password({ length: 10 }),
  };
  await page.goto("");
  const navigationPage = new NavigationPage(page);
  const authPage = new AuthPage(page);
  await navigationPage.clickRegisterLink();
  await test.step("Fill registration form and submit", async () => {
    await authPage.fillRegistrationForm(
      personalInfo.firstName,
      personalInfo.lastName,
      personalInfo.email,
      personalInfo.password,
      personalInfo.password,
    );
    await authPage.clickRegisterButton();
  });
  await expect(page.getByText("Your registration completed")).toHaveText(
    "Your registration completed",
  );
  await expect(page.getByText("Your registration completed")).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue" })).toBeVisible();
  await expect(navigationPage.logoutLink).toHaveText("Log out");
  await expect(navigationPage.registerLink).not.toBeVisible();
  await expect(navigationPage.loginLink).not.toBeVisible();
  await expect(navigationPage.getAccountLink(personalInfo.email)).toBeVisible();
  await saveRegisteredUser(personalInfo);
  await expect(await readRegisteredUsers()).toContainEqual(personalInfo);
});

test("REG002 - Verify registration with existing email", async ({ page }) => {
  const existingEmail = "l23@gmail.com";
  const personalInfo = {
    firstName: faker.person.fullName(),
    lastName: faker.person.lastName(),
    email: existingEmail,
    password: faker.internet.password(),
  };

  await page.goto("");
  const navigationPage = new NavigationPage(page);
  const authPage = new AuthPage(page);
  await navigationPage.clickRegisterLink();
  await test.step("Fill registration form and submit", async () => {
    await authPage.fillRegistrationForm(
      personalInfo.firstName,
      personalInfo.lastName,
      personalInfo.email,
      personalInfo.password,
      personalInfo.password,
    );
    await authPage.clickRegisterButton();
  });

  await expect(page.getByText("The specified email already exists")).toHaveText(
    "The specified email already exists",
  );
  await expect(
    page.getByText("The specified email already exists"),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Continue" }),
  ).not.toBeVisible();
  await expect(navigationPage.logoutLink).not.toBeVisible();
  await expect(navigationPage.registerLink).toBeVisible();
  await expect(navigationPage.loginLink).toBeVisible();
});

test("REG003 - Verify registration with mismatched passwords", async ({ page }) => {
  const personalInfo = {
    firstName: faker.person.fullName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email(),
    password: faker.internet.password(),
    confirmPassword: `${faker.internet.password()}`,
  };

  await page.goto("");
  const navigationPage = new NavigationPage(page);
  const authPage = new AuthPage(page);
  await navigationPage.clickRegisterLink();
  await authPage.fillRegistrationForm(
    personalInfo.firstName,
    personalInfo.lastName,
    personalInfo.email,
    personalInfo.password,
    personalInfo.confirmPassword,
  );
  await authPage.clickRegisterButton();

  await expect(authPage.fieldValidationError).toHaveText(
    "The password and confirmation password do not match.",
  );
});

test("REG004 - Verify that a min length of 6 characters is enforced for passwords", async ({ page }) => {
  const personalInfo = {
    firstName: faker.person.fullName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email(),
    password: faker.internet.password({ length: 5}),
  };

  await page.goto("");
  const navigationPage = new NavigationPage(page);
  const authPage = new AuthPage(page);
  await navigationPage.clickRegisterLink();
  await authPage.fillRegistrationForm(
    personalInfo.firstName,
    personalInfo.lastName,
    personalInfo.email,
    personalInfo.password,
    personalInfo.password,
  );
  
  await expect(authPage.fieldValidationError).toHaveText(
    "The password should have at least 6 characters.",
  );
  await expect(authPage.fieldValidationError).toBeVisible();
});

test("REG005 - Verify registration with missing required fields", async ({ page }) => {
  const personalInfo = {
    firstName: "",
    lastName: "",
    email: faker.internet.email(),
    password: "",
    confirmPassword: "",
  };

  await page.goto("");
  const navigationPage = new NavigationPage(page);
  const authPage = new AuthPage(page);
  await navigationPage.clickRegisterLink();
  await test.step("Submit registration form with empty fields", async () => {
    await authPage.fillRegistrationForm(
      personalInfo.firstName,
      personalInfo.lastName,
      personalInfo.email,
      personalInfo.password,
      personalInfo.confirmPassword,
    );
    await authPage.clickRegisterButton();
  });

  const requiredFields = [
    { name: "First name", value: personalInfo.firstName },
    { name: "Last name", value: personalInfo.lastName },
    { name: "Email", value: personalInfo.email },
    { name: "Password", value: personalInfo.password },
    { name: "Password", value: personalInfo.confirmPassword },
  ];

  //* Checks if field is empty and if empty return the error message
  await expect(authPage.fieldValidationError).toHaveText(
    requiredFields
      .filter(({ value }) => value.trim() === "")
      .map(({ name }) => authPage.getRequiredFieldError(name)),
  );
});
