/**
 * @fileoverview Navigation Component for Header/Nav Bar Interactions
 * @description Reusable component for header/navigation bar interactions.
 * @module components/NavigationComponent
 * @author Vicky
 * @version 1.0.0
 */

import {expect, Locator, Page} from '@playwright/test';
import {BaseComponent} from './BaseComponent';

/**
 * Navigation Component for Header/Nav Bar Interactions
 *
 * @class NavigationComponent
 * @extends {BaseComponent}
 *
 * @description
 * NavigationComponent provides methods for interacting with navigation bars,
 * headers, and menus. Supports desktop and mobile navigation patterns.
 *
 * ## Features:
 * - Logo and home navigation
 * - Menu item clicks
 * - Search functionality
 * - User menu (login/logout)
 * - Mobile menu toggle
 * - Login state assertions
 *
 * @example
 * // Basic usage
 * const nav = new NavigationComponent(page);
 * await nav.clickMenuItem('Products');
 * await nav.search('laptop');
 *
 * @example
 * // User authentication
 * await nav.assertLoggedOut();
 * await nav.clickLogin();
 * // ... login flow ...
 * await nav.assertLoggedIn();
 * await nav.clickLogout();
 *
 * @see {@link BaseComponent} - Parent class
 */
export class NavigationComponent extends BaseComponent {
    /**
     * Logo element locator
     * @readonly
     * @type {Locator}
     */
    readonly logo: Locator;

    /**
     * Home link locator
     * @readonly
     * @type {Locator}
     */
    readonly homeLink: Locator;

    /**
     * Menu items locator
     * @readonly
     * @type {Locator}
     */
    readonly menuItems: Locator;

    /**
     * Search input locator
     * @readonly
     * @type {Locator}
     */
    readonly searchInput: Locator;

    /**
     * Search button locator
     * @readonly
     * @type {Locator}
     */
    readonly searchButton: Locator;

    /**
     * User menu dropdown locator
     * @readonly
     * @type {Locator}
     */
    readonly userMenu: Locator;

    /**
     * Login button/link locator
     * @readonly
     * @type {Locator}
     */
    readonly loginButton: Locator;

    /**
     * Logout button locator
     * @readonly
     * @type {Locator}
     */
    readonly logoutButton: Locator;

    /**
     * Mobile menu toggle (hamburger) locator
     * @readonly
     * @type {Locator}
     */
    readonly mobileMenuToggle: Locator;

    /**
     * Mobile menu container locator
     * @readonly
     * @type {Locator}
     */
    readonly mobileMenu: Locator;

    /**
     * Creates an instance of NavigationComponent
     *
     * @constructor
     * @param {Page} page - Playwright Page instance
     * @param {string} [rootSelector='nav, header, [role="navigation"]'] - CSS selector
     *
     * @example
     * const nav = new NavigationComponent(page);
     * const customNav = new NavigationComponent(page, '#main-nav');
     */
    constructor(page: Page, rootSelector: string = 'nav, header, [role="navigation"]') {
        super(page, rootSelector);

        // Initialize navigation locators
        this.logo = this.locator('.logo').or(this.getByRole('img', {name: /logo/i}));
        this.homeLink = this.getByRole('link', {name: /home/i});
        this.menuItems = this.getByRole('menuitem').or(this.locator('.nav-item'));
        this.searchInput = this.getByRole('searchbox').or(this.getByPlaceholder(/search/i));
        this.searchButton = this.getByRole('button', {name: /search/i});
        this.userMenu = this.locator('[data-testid="user-menu"]').or(this.locator('.user-menu'));
        this.loginButton = this.getByRole('link', {name: /login|sign in/i});
        this.logoutButton = this.getByRole('button', {name: /logout|sign out/i});
        this.mobileMenuToggle = this.getByRole('button', {name: /menu/i}).or(this.locator('.hamburger'));
        this.mobileMenu = this.locator('.mobile-menu').or(this.locator('[data-testid="mobile-menu"]'));
    }

    // ============ Navigation Actions ============

    /**
     * Click the logo to navigate home
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await nav.clickLogo();
     */
    async clickLogo(): Promise<void> {
        this.logger.info('Clicking logo');
        await this.logo.click();
    }

    /**
     * Navigate to home via home link
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await nav.goHome();
     */
    async goHome(): Promise<void> {
        this.logger.info('Navigating to home');
        await this.homeLink.click();
    }

    /**
     * Click a menu item by its name
     *
     * @async
     * @param {string} name - The menu item name/text
     * @returns {Promise<void>}
     *
     * @example
     * await nav.clickMenuItem('Products');
     * await nav.clickMenuItem('About Us');
     */
    async clickMenuItem(name: string): Promise<void> {
        this.logger.info(`Clicking menu item: ${name}`);
        await this.getByRole('link', {name}).click();
    }

    /**
     * Search for a term using the search button
     *
     * @async
     * @param {string} term - Search term
     * @returns {Promise<void>}
     *
     * @example
     * await nav.search('laptop');
     */
    async search(term: string): Promise<void> {
        this.logger.info(`Searching for: ${term}`);
        await this.searchInput.fill(term);
        await this.searchButton.click();
    }

    /**
     * Search for a term by pressing Enter
     *
     * @async
     * @param {string} term - Search term
     * @returns {Promise<void>}
     *
     * @example
     * await nav.searchWithEnter('laptop');
     */
    async searchWithEnter(term: string): Promise<void> {
        this.logger.info(`Searching for: ${term}`);
        await this.searchInput.fill(term);
        await this.searchInput.press('Enter');
    }

    /**
     * Open the user menu dropdown
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await nav.openUserMenu();
     */
    async openUserMenu(): Promise<void> {
        this.logger.info('Opening user menu');
        await this.userMenu.click();
    }

    /**
     * Click the login button/link
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await nav.clickLogin();
     */
    async clickLogin(): Promise<void> {
        this.logger.info('Clicking login');
        await this.loginButton.click();
    }

    /**
     * Click logout (opens user menu first)
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await nav.clickLogout();
     */
    async clickLogout(): Promise<void> {
        this.logger.info('Clicking logout');
        await this.openUserMenu();
        await this.logoutButton.click();
    }

    /**
     * Toggle the mobile menu
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await nav.toggleMobileMenu();
     */
    async toggleMobileMenu(): Promise<void> {
        this.logger.info('Toggling mobile menu');
        await this.mobileMenuToggle.click();
    }

    /**
     * Open mobile menu if not already open
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await nav.openMobileMenu();
     */
    async openMobileMenu(): Promise<void> {
        if (!await this.mobileMenu.isVisible()) {
            await this.toggleMobileMenu();
            await expect(this.mobileMenu).toBeVisible();
        }
    }

    /**
     * Close mobile menu if open
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await nav.closeMobileMenu();
     */
    async closeMobileMenu(): Promise<void> {
        if (await this.mobileMenu.isVisible()) {
            await this.toggleMobileMenu();
            await expect(this.mobileMenu).toBeHidden();
        }
    }

    // ============ Getter Methods ============

    /**
     * Get all menu item texts
     *
     * @async
     * @returns {Promise<string[]>} Array of menu item texts
     *
     * @example
     * const items = await nav.getMenuItemTexts();
     */
    async getMenuItemTexts(): Promise<string[]> {
        return await this.menuItems.allTextContents();
    }

    /**
     * Get the current search input value
     *
     * @async
     * @returns {Promise<string>} Search input value
     *
     * @example
     * const term = await nav.getSearchValue();
     */
    async getSearchValue(): Promise<string> {
        return await this.searchInput.inputValue();
    }

    // ============ Assertion Methods ============

    /**
     * Assert user is logged in (user menu visible, login hidden)
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await nav.assertLoggedIn();
     */
    async assertLoggedIn(): Promise<void> {
        await expect(this.userMenu).toBeVisible();
        await expect(this.loginButton).toBeHidden();
    }

    /**
     * Assert user is logged out (login visible, user menu hidden)
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await nav.assertLoggedOut();
     */
    async assertLoggedOut(): Promise<void> {
        await expect(this.loginButton).toBeVisible();
        await expect(this.userMenu).toBeHidden();
    }

    /**
     * Assert a menu item exists
     *
     * @async
     * @param {string} name - Menu item name
     * @returns {Promise<void>}
     *
     * @example
     * await nav.assertMenuItemExists('Products');
     */
    async assertMenuItemExists(name: string): Promise<void> {
        await expect(this.getByRole('link', {name})).toBeVisible();
    }

    /**
     * Assert mobile menu is visible
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await nav.assertMobileMenuVisible();
     */
    async assertMobileMenuVisible(): Promise<void> {
        await expect(this.mobileMenu).toBeVisible();
    }

    /**
     * Assert mobile menu is hidden
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await nav.assertMobileMenuHidden();
     */
    async assertMobileMenuHidden(): Promise<void> {
        await expect(this.mobileMenu).toBeHidden();
    }
}

