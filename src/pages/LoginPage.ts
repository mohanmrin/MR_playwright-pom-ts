/**
 * @fileoverview Login Page Object for Authentication Testing
 * @description Demonstrates authentication flow with form handling.
 * Used for testing login functionality and auth state management.
 * @module pages/LoginPage
 * @author Vicky
 * @version 1.0.0
 */

import {BrowserContext, expect, Locator, Page} from '@playwright/test';
import {BasePage} from './BasePage';
import type {User} from '../types';

/**
 * Login Page Object for Authentication Testing
 *
 * @class LoginPage
 * @extends {BasePage}
 *
 * @description
 * LoginPage encapsulates all interactions with the login/authentication page.
 * It provides methods for credential entry, form submission, error handling,
 * and social login options.
 *
 * ## Features:
 * - Username/password login
 * - Remember me functionality
 * - Social login (Google, GitHub)
 * - Form validation testing
 * - Error message handling
 * - Loading state management
 *
 * ## Locator Strategies:
 * - `getByLabel()` - For form inputs
 * - `getByRole()` - For buttons and links
 * - `.or()` - For fallback locators
 * - `data-testid` - For error messages
 *
 * @example
 * // Basic login
 * const loginPage = new LoginPage(page);
 * await loginPage.navigate();
 * await loginPage.login('testuser', 'password123');
 *
 * @example
 * // Login with User object
 * const user: User = { username: 'admin', password: 'admin123' };
 * await loginPage.loginWithUser(user);
 *
 * @example
 * // Validate error messages
 * await loginPage.login('invalid', 'wrong');
 * await loginPage.assertErrorDisplayed('Invalid credentials');
 *
 * @see {@link BasePage} - Parent class with common functionality
 * @see {@link User} - User type definition
 */
export class LoginPage extends BasePage {
    /**
     * Page URL path
     * @readonly
     * @type {string}
     */
    readonly pageUrl = '/login';

    /**
     * Expected page title (matches "Login" or "Sign In")
     * @readonly
     * @type {RegExp}
     */
    readonly pageTitle = /Login|Sign In/;

    // ============ Page Locators ============

    /**
     * Username or email input field
     * @readonly
     * @type {Locator}
     */
    readonly usernameInput: Locator;

    /**
     * Password input field
     * @readonly
     * @type {Locator}
     */
    readonly passwordInput: Locator;

    /**
     * Login/Sign In submit button
     * @readonly
     * @type {Locator}
     */
    readonly loginButton: Locator;

    /**
     * Remember me checkbox
     * @readonly
     * @type {Locator}
     */
    readonly rememberMeCheckbox: Locator;

    /**
     * Forgot password link
     * @readonly
     * @type {Locator}
     */
    readonly forgotPasswordLink: Locator;

    /**
     * Register/Sign up link
     * @readonly
     * @type {Locator}
     */
    readonly registerLink: Locator;

    /**
     * General error message element
     * @readonly
     * @type {Locator}
     */
    readonly errorMessage: Locator;

    /**
     * Username field-specific error
     * @readonly
     * @type {Locator}
     */
    readonly usernameError: Locator;

    /**
     * Password field-specific error
     * @readonly
     * @type {Locator}
     */
    readonly passwordError: Locator;

    /**
     * Google OAuth login button
     * @readonly
     * @type {Locator}
     */
    readonly googleLoginButton: Locator;

    /**
     * GitHub OAuth login button
     * @readonly
     * @type {Locator}
     */
    readonly githubLoginButton: Locator;

    /**
     * Loading spinner indicator
     * @readonly
     * @type {Locator}
     */
    readonly loadingSpinner: Locator;

    /**
     * Creates an instance of LoginPage
     *
     * @constructor
     * @param {Page} page - Playwright Page instance
     * @param {BrowserContext} [context] - Optional browser context
     *
     * @description
     * Initializes all locators using multiple strategies with fallbacks
     * for maximum compatibility across different login page implementations.
     *
     * @example
     * const loginPage = new LoginPage(page);
     */
    constructor(page: Page, context?: BrowserContext) {
        super(page, context);

        // Form elements using multiple locator strategies
        this.usernameInput = page.getByLabel('Username').or(page.getByLabel('Email'));
        this.passwordInput = page.getByLabel('Password');
        this.loginButton = page.getByRole('button', {name: /login|sign in/i});
        this.rememberMeCheckbox = page.getByLabel(/remember me/i);
        this.forgotPasswordLink = page.getByRole('link', {name: /forgot password/i});
        this.registerLink = page.getByRole('link', {name: /register|sign up/i});

        // Error message locators
        this.errorMessage = page.locator('[data-testid="error-message"]').or(page.locator('.error-message'));
        this.usernameError = page.locator('[data-testid="username-error"]');
        this.passwordError = page.locator('[data-testid="password-error"]');

        // Social login locators
        this.googleLoginButton = page.getByRole('button', {name: /google/i});
        this.githubLoginButton = page.getByRole('button', {name: /github/i});

        // Loading indicator
        this.loadingSpinner = page.locator('.loading-spinner').or(page.locator('[data-testid="loading"]'));
    }

    // ============ Login Actions ============

    /**
     * Perform login with username and password
     *
     * @async
     * @param {string} username - Username or email
     * @param {string} password - Password
     * @returns {Promise<void>}
     *
     * @description
     * Enters credentials and clicks the login button.
     *
     * @example
     * await loginPage.login('testuser', 'password123');
     */
    async login(username: string, password: string): Promise<void> {
        this.logger.info(`Logging in as: ${username}`);
        await this.enterUsername(username);
        await this.enterPassword(password);
        await this.clickLogin();
    }

    /**
     * Login using a User object
     *
     * @async
     * @param {User} user - User object with username and password
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.loginWithUser({ username: 'admin', password: 'admin123' });
     */
    async loginWithUser(user: User): Promise<void> {
        await this.login(user.username, user.password);
    }

    /**
     * Login and wait for navigation to expected URL
     *
     * @async
     * @param {string} username - Username or email
     * @param {string} password - Password
     * @param {string | RegExp} expectedUrl - URL to wait for after login
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.loginAndWait('admin', 'admin123', '/dashboard');
     */
    async loginAndWait(username: string, password: string, expectedUrl: string | RegExp): Promise<void> {
        await this.login(username, password);
        await this.waitForUrl(expectedUrl);
    }

    /**
     * Enter username into the username field
     *
     * @async
     * @param {string} username - Username to enter
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.enterUsername('testuser');
     */
    async enterUsername(username: string): Promise<void> {
        await this.usernameInput.clear();
        await this.usernameInput.fill(username);
    }

    /**
     * Enter password into the password field
     *
     * @async
     * @param {string} password - Password to enter
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.enterPassword('secret123');
     */
    async enterPassword(password: string): Promise<void> {
        await this.passwordInput.clear();
        await this.passwordInput.fill(password);
    }

    /**
     * Click the login button
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.clickLogin();
     */
    async clickLogin(): Promise<void> {
        await this.loginButton.click();
    }

    /**
     * Check the "Remember me" checkbox
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.checkRememberMe();
     */
    async checkRememberMe(): Promise<void> {
        await this.rememberMeCheckbox.check();
    }

    /**
     * Click the "Forgot password" link
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.clickForgotPassword();
     */
    async clickForgotPassword(): Promise<void> {
        await this.forgotPasswordLink.click();
    }

    /**
     * Click the register/sign up link
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.clickRegister();
     */
    async clickRegister(): Promise<void> {
        await this.registerLink.click();
    }

    // ============ Social Login Actions ============

    /**
     * Click Google OAuth login button
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.clickGoogleLogin();
     */
    async clickGoogleLogin(): Promise<void> {
        await this.googleLoginButton.click();
    }

    /**
     * Click GitHub OAuth login button
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.clickGithubLogin();
     */
    async clickGithubLogin(): Promise<void> {
        await this.githubLoginButton.click();
    }

    // ============ Validation Methods ============

    /**
     * Submit the form without entering credentials
     *
     * @async
     * @returns {Promise<void>}
     *
     * @description
     * Useful for testing form validation.
     *
     * @example
     * await loginPage.submitEmptyForm();
     * await loginPage.assertUsernameError('Username is required');
     */
    async submitEmptyForm(): Promise<void> {
        await this.clickLogin();
    }

    /**
     * Clear all form fields
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.clearForm();
     */
    async clearForm(): Promise<void> {
        await this.usernameInput.clear();
        await this.passwordInput.clear();
    }

    // ============ Getter Methods ============

    /**
     * Get the general error message text
     *
     * @async
     * @returns {Promise<string>} Error message text
     *
     * @example
     * const error = await loginPage.getErrorMessage();
     */
    async getErrorMessage(): Promise<string> {
        return await this.getText(this.errorMessage);
    }

    /**
     * Get the username field error text
     *
     * @async
     * @returns {Promise<string>} Username error text
     *
     * @example
     * const error = await loginPage.getUsernameError();
     */
    async getUsernameError(): Promise<string> {
        return await this.getText(this.usernameError);
    }

    /**
     * Get the password field error text
     *
     * @async
     * @returns {Promise<string>} Password error text
     *
     * @example
     * const error = await loginPage.getPasswordError();
     */
    async getPasswordError(): Promise<string> {
        return await this.getText(this.passwordError);
    }

    // ============ Assertion Methods ============

    /**
     * Assert the login form is visible
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.assertLoginFormVisible();
     */
    async assertLoginFormVisible(): Promise<void> {
        await expect(this.usernameInput).toBeVisible();
        await expect(this.passwordInput).toBeVisible();
        await expect(this.loginButton).toBeVisible();
    }

    /**
     * Assert an error message is displayed
     *
     * @async
     * @param {string | RegExp} [expectedMessage] - Optional expected message
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.assertErrorDisplayed();
     * await loginPage.assertErrorDisplayed('Invalid credentials');
     */
    async assertErrorDisplayed(expectedMessage?: string | RegExp): Promise<void> {
        await expect(this.errorMessage).toBeVisible();
        if (expectedMessage) {
            await expect(this.errorMessage).toHaveText(expectedMessage);
        }
    }

    /**
     * Assert no error message is displayed
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.assertNoError();
     */
    async assertNoError(): Promise<void> {
        await expect(this.errorMessage).toBeHidden();
    }

    /**
     * Assert username field has an error
     *
     * @async
     * @param {string | RegExp} [expectedMessage] - Optional expected message
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.assertUsernameError('Username is required');
     */
    async assertUsernameError(expectedMessage?: string | RegExp): Promise<void> {
        await expect(this.usernameError).toBeVisible();
        if (expectedMessage) {
            await expect(this.usernameError).toHaveText(expectedMessage);
        }
    }

    /**
     * Assert password field has an error
     *
     * @async
     * @param {string | RegExp} [expectedMessage] - Optional expected message
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.assertPasswordError('Password is required');
     */
    async assertPasswordError(expectedMessage?: string | RegExp): Promise<void> {
        await expect(this.passwordError).toBeVisible();
        if (expectedMessage) {
            await expect(this.passwordError).toHaveText(expectedMessage);
        }
    }

    /**
     * Assert login button is enabled
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.assertLoginButtonEnabled();
     */
    async assertLoginButtonEnabled(): Promise<void> {
        await expect(this.loginButton).toBeEnabled();
    }

    /**
     * Assert login button is disabled
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.assertLoginButtonDisabled();
     */
    async assertLoginButtonDisabled(): Promise<void> {
        await expect(this.loginButton).toBeDisabled();
    }

    /**
     * Assert loading spinner is visible
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.assertLoading();
     */
    async assertLoading(): Promise<void> {
        await expect(this.loadingSpinner).toBeVisible();
    }

    /**
     * Assert loading spinner is hidden
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.assertNotLoading();
     */
    async assertNotLoading(): Promise<void> {
        await expect(this.loadingSpinner).toBeHidden();
    }

    /**
     * Assert "Remember me" checkbox is checked
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.assertRememberMeChecked();
     */
    async assertRememberMeChecked(): Promise<void> {
        await expect(this.rememberMeCheckbox).toBeChecked();
    }

    /**
     * Assert "Remember me" checkbox is unchecked
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await loginPage.assertRememberMeUnchecked();
     */
    async assertRememberMeUnchecked(): Promise<void> {
        await expect(this.rememberMeCheckbox).not.toBeChecked();
    }

    // ============ State Check Methods ============

    /**
     * Check if login form is displayed
     *
     * @async
     * @returns {Promise<boolean>} True if all form elements are visible
     *
     * @example
     * if (await loginPage.isLoginFormDisplayed()) { ... }
     */
    async isLoginFormDisplayed(): Promise<boolean> {
        return await this.usernameInput.isVisible() &&
            await this.passwordInput.isVisible() &&
            await this.loginButton.isVisible();
    }

    /**
     * Check if an error message is displayed
     *
     * @async
     * @returns {Promise<boolean>} True if error is visible
     *
     * @example
     * if (await loginPage.isErrorDisplayed()) { ... }
     */
    async isErrorDisplayed(): Promise<boolean> {
        return await this.errorMessage.isVisible();
    }

    /**
     * Check if loading spinner is visible
     *
     * @async
     * @returns {Promise<boolean>} True if loading
     *
     * @example
     * if (await loginPage.isLoading()) { ... }
     */
    async isLoading(): Promise<boolean> {
        return await this.loadingSpinner.isVisible();
    }
}

