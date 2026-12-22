import { Locator, Page } from '@playwright/test';

export class AuthPage {
    readonly page: Page;
    readonly registerLink: Locator;
    readonly registerButton: Locator;
    readonly loginLink: Locator;
    readonly loginButton: Locator;
    readonly loginValidationError: Locator;

    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly confirmPasswordInput: Locator;
    readonly maleOption: Locator;
    readonly femaleOption: Locator
    readonly fieldValidationError: Locator;


    constructor(page: Page) {
        this.page = page;
        this.registerLink = page.getByRole('link', { name: 'Register' });
        this.registerButton = page.getByRole('button', { name: 'Register' });
        this.loginLink = page.getByRole('link', { name: 'Log in' });
        this.loginButton = page.getByRole('button', { name: 'Log in' });
        this.loginValidationError = page.locator(".validation-summary-errors");
        this.firstNameInput = page.getByRole('textbox', { name: 'First name:' });
        this.lastNameInput = page.getByRole('textbox', { name: 'Last name:' });
        this.emailInput = page.getByRole('textbox', { name: 'Email:' });
        this.passwordInput = page.getByRole('textbox', { name: 'Password:', exact: true });
        this.confirmPasswordInput = page.getByRole('textbox', { name: 'Confirm password:' });
        this.maleOption = page.getByRole('radio', { name: 'Male' });
        this.femaleOption = page.getByRole("radio", { name: "Female" });
        this.fieldValidationError = page.locator(".field-validation-error");
    };

    async clickRegisterLink() {
        await this.registerLink.click();
    };

    async fillRegistrationForm(firstName: string, lastName: string, email: string, password: string, confirmPassword: string) {
        await this.firstNameInput.fill(firstName);
        await this.lastNameInput.fill(lastName);
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.confirmPasswordInput.fill(confirmPassword);
    };

    async clickRegisterButton() {
        await this.registerButton.click();
    }

    getRequiredFieldError(input: string): string {
        return `${input} is required.`;
    }

   
}