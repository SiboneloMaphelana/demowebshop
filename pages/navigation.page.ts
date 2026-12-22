import { expect, Locator, Page } from '@playwright/test';

export class NavigationPage {
    readonly page: Page;
    readonly registerLink: Locator;
    readonly loginLink: Locator;
    readonly logoutLink: Locator;

    constructor(page: Page) {
        this.page = page;
        this.registerLink = page.getByRole('link', { name: 'Register' });
        this.loginLink = page.getByRole('link', { name: 'Log in' });
        this.logoutLink = page.getByRole('link', { name: 'Log out' });
    }

    async clickRegisterLink() {
        await this.registerLink.click();
    }

    async clickLoginLink() {
        await this.loginLink.click();
    }

    async logoutIfLoggedIn() {
        if (await this.logoutLink.isVisible()) {
            await this.logoutLink.click();
            await expect(this.loginLink).toBeVisible();
            await expect(this.registerLink).toBeVisible();
        }
    }

    getAccountLink(email: string): Locator {
        return this.page.getByRole('link', { name: email, exact: true });
    }
}