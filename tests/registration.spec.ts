import { test, expect } from "@playwright/test";
import { AuthPage } from "../pages/auth.page";
import { faker } from "@faker-js/faker";
import {
  readRegisteredUsers,
  saveRegisteredUser,
} from "../utils/user-storage";


test("Verify successful user registration", async ({ page }) => {
  const personalInfo = {
    firstName: faker.person.fullName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email(),
    password: faker.internet.password({ length: 10 }),
  };
  await page.goto("");
  const authPage = new AuthPage(page);
  await authPage.clickRegisterLink();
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
  await expect(page.getByRole("link", { name: "Log out" })).toHaveText(
    "Log out",
  );
  await expect(page.getByRole("link", { name: "Register" })).not.toBeVisible();
  await expect(page.getByRole("link", { name: "Log in" })).not.toBeVisible();
  await expect(
    page.getByRole("link", { name: personalInfo.email, exact: true }),
  ).toBeVisible();
  await saveRegisteredUser(personalInfo);
  await expect(await readRegisteredUsers()).toContainEqual(personalInfo);
});

test("Verify registration with existing email", async ({ page }) => {
  const existingEmail = "l23@gmail.com";
  const personalInfo = {
    firstName: faker.person.fullName(),
    lastName: faker.person.lastName(),
    email: existingEmail,
    password: faker.internet.password(),
  };

  await page.goto("");
  const authPage = new AuthPage(page);
  await authPage.clickRegisterLink();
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
  await expect(page.getByRole("link", { name: "Log out" })).not.toBeVisible();
  await expect(page.getByRole("link", { name: "Register" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
});

test("Verify registration with mismatched passwords", async ({ page }) => {
  const personalInfo = {
    firstName: faker.person.fullName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email(),
    password: faker.internet.password(),
    confirmPassword: `${faker.internet.password()}`,
  };

  await page.goto("");
  const authPage = new AuthPage(page);
  await authPage.clickRegisterLink();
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

test("Verify that a min length of 6 characters is enforced for passwords", async ({ page }) => {
  const personalInfo = {
    firstName: faker.person.fullName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email(),
    password: faker.internet.password({ length: 5}),
  };

  await page.goto("");
  const authPage = new AuthPage(page);
  await authPage.clickRegisterLink();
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

test("Verify registration with missing required fields", async ({ page }) => {
  const personalInfo = {
    firstName: "",
    lastName: "",
    email: faker.internet.email(),
    password: "",
    confirmPassword: "",
  };

  await page.goto("");
  const authPage = new AuthPage(page);
  await authPage.clickRegisterLink();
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
