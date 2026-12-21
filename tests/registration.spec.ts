import { test, expect } from '@playwright/test';
import { AuthPage } from '../pages/auth.page';
import { faker } from '@faker-js/faker';


test('Verify successful user registration', async ({ page }) => {
  const personalInfo = {
    firstName: faker.person.fullName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email(),
    password: faker.internet.password()
  };
  await page.goto('');
  const authPage = new AuthPage(page);
  await authPage.clickRegisterLink();
  await authPage.fillRegistrationForm(personalInfo.firstName, personalInfo.lastName, personalInfo.email, personalInfo.password, personalInfo.password);
  await authPage.clickRegisterButton();
  await expect(page.getByText('Your registration completed')).toHaveText('Your registration completed');
  await expect(page.getByText('Your registration completed')).toBeVisible(); 
  await expect(page.getByRole('link', { name: 'Log out' })).toHaveText('Log out');
  await expect(page.getByRole('link', { name: 'Register'})).not.toBeVisible();
  await expect(page.getByRole('link', { name: 'Log in'})).not.toBeVisible();
  await expect(page.getByRole('link', { name: personalInfo.email , exact: true })).toBeVisible();
});