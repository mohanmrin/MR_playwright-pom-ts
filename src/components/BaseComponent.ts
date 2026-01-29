/**
 * @fileoverview Base Component Class for Reusable UI Components
 * @description Foundation for reusable UI component objects.
 * Components represent smaller, reusable parts of pages (modals, forms, navigation, etc.)
 * @module components/BaseComponent
 * @author Vicky
 * @version 1.0.0
 */

import {expect, Locator, Page} from '@playwright/test';
import {Logger} from '../utils/logger';

/**
 * Base Component Class
 *
 * @abstract
 * @class BaseComponent
 *
 * @description
 * BaseComponent is an abstract base class for creating reusable UI component objects.
 * Unlike page objects that represent entire pages, components represent smaller,
 * reusable parts of pages such as modals, forms, navigation bars, etc.
 *
 * ## Design Pattern:
 * - **Component Object Model**: Encapsulates component structure and behavior
 * - **Composition**: Components can be composed within page objects
 *
 * ## Key Features:
 * - Root-scoped locators (all queries are relative to component root)
 * - Visibility and wait methods
 * - Assertion methods
 * - Helper methods for common locator strategies
 *
 * @example
 * // Create a custom component
 * class SearchComponent extends BaseComponent {
 *   readonly input: Locator;
 *   readonly button: Locator;
 *
 *   constructor(page: Page) {
 *     super(page, '.search-container');
 *     this.input = this.getByPlaceholder('Search...');
 *     this.button = this.getByRole('button', { name: 'Search' });
 *   }
 *
 *   async search(term: string): Promise<void> {
 *     await this.input.fill(term);
 *     await this.button.click();
 *   }
 * }
 *
 * @see {@link FormComponent} - Form handling component
 * @see {@link ModalComponent} - Modal/dialog component
 * @see {@link NavigationComponent} - Navigation bar component
 */
export abstract class BaseComponent {
    /**
     * Playwright Page instance
     * @protected
     * @readonly
     * @type {Page}
     */
    protected readonly page: Page;

    /**
     * Root locator for the component
     * @protected
     * @readonly
     * @type {Locator}
     * @description All child locators are scoped to this root element.
     */
    protected readonly root: Locator;

    /**
     * Logger instance for this component
     * @protected
     * @readonly
     * @type {Logger}
     */
    protected readonly logger: Logger;

    /**
     * Creates an instance of BaseComponent
     *
     * @constructor
     * @param {Page} page - Playwright Page instance
     * @param {string | Locator} rootSelector - CSS selector string or Locator for component root
     *
     * @description
     * Initializes the component with a root element. All child locators will be
     * scoped to this root, ensuring component isolation.
     *
     * @example
     * // Using CSS selector
     * super(page, '.modal-container');
     *
     * // Using Locator
     * super(page, page.getByTestId('search-box'));
     */
    constructor(page: Page, rootSelector: string | Locator) {
        this.page = page;
        this.root = typeof rootSelector === 'string'
            ? page.locator(rootSelector)
            : rootSelector;
        this.logger = new Logger(this.constructor.name);
    }

    // ============ Visibility Methods ============

    /**
     * Check if component is visible
     *
     * @async
     * @returns {Promise<boolean>} True if component root is visible
     *
     * @example
     * if (await modal.isVisible()) { ... }
     */
    async isVisible(): Promise<boolean> {
        return await this.root.isVisible();
    }

    /**
     * Wait for component to become visible
     *
     * @async
     * @param {number} [timeout] - Maximum wait time in milliseconds
     * @returns {Promise<void>}
     *
     * @example
     * await modal.waitForVisible();
     * await modal.waitForVisible(5000);
     */
    async waitForVisible(timeout?: number): Promise<void> {
        await this.root.waitFor({state: 'visible', timeout});
    }

    /**
     * Wait for component to become hidden
     *
     * @async
     * @param {number} [timeout] - Maximum wait time in milliseconds
     * @returns {Promise<void>}
     *
     * @example
     * await modal.waitForHidden();
     */
    async waitForHidden(timeout?: number): Promise<void> {
        await this.root.waitFor({state: 'hidden', timeout});
    }

    // ============ Assertion Methods ============

    /**
     * Assert component is visible
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await modal.assertVisible();
     */
    async assertVisible(): Promise<void> {
        await expect(this.root).toBeVisible();
    }

    /**
     * Assert component is hidden
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await modal.assertHidden();
     */
    async assertHidden(): Promise<void> {
        await expect(this.root).toBeHidden();
    }

    // ============ Helper Methods ============

    /**
     * Get the root locator of this component
     *
     * @returns {Locator} The root locator
     *
     * @example
     * const rootElement = component.getRoot();
     */
    getRoot(): Locator {
        return this.root;
    }

    /**
     * Get the Playwright Page instance
     *
     * @returns {Page} The Page instance
     *
     * @example
     * const page = component.getPage();
     */
    getPage(): Page {
        return this.page;
    }

    /**
     * Get locator relative to component root
     *
     * @protected
     * @param {string} selector - CSS selector
     * @returns {Locator} Locator scoped to component root
     *
     * @example
     * this.title = this.locator('.modal-title');
     */
    protected locator(selector: string): Locator {
        return this.root.locator(selector);
    }

    /**
     * Get element by role relative to component root
     *
     * @protected
     * @param {Parameters<Locator['getByRole']>[0]} role - ARIA role
     * @param {Parameters<Locator['getByRole']>[1]} [options] - Role options
     * @returns {Locator} Locator scoped to component root
     *
     * @example
     * this.submitButton = this.getByRole('button', { name: 'Submit' });
     */
    protected getByRole(role: Parameters<Locator['getByRole']>[0], options?: Parameters<Locator['getByRole']>[1]): Locator {
        return this.root.getByRole(role, options);
    }

    /**
     * Get element by text relative to component root
     *
     * @protected
     * @param {string | RegExp} text - Text to match
     * @param {Object} [options] - Match options
     * @param {boolean} [options.exact] - Exact match
     * @returns {Locator} Locator scoped to component root
     *
     * @example
     * this.errorText = this.getByText('Error occurred');
     */
    protected getByText(text: string | RegExp, options?: { exact?: boolean }): Locator {
        return this.root.getByText(text, options);
    }

    /**
     * Get element by label relative to component root
     *
     * @protected
     * @param {string | RegExp} text - Label text
     * @param {Object} [options] - Match options
     * @param {boolean} [options.exact] - Exact match
     * @returns {Locator} Locator scoped to component root
     *
     * @example
     * this.emailInput = this.getByLabel('Email');
     */
    protected getByLabel(text: string | RegExp, options?: { exact?: boolean }): Locator {
        return this.root.getByLabel(text, options);
    }

    /**
     * Get element by placeholder relative to component root
     *
     * @protected
     * @param {string | RegExp} text - Placeholder text
     * @param {Object} [options] - Match options
     * @param {boolean} [options.exact] - Exact match
     * @returns {Locator} Locator scoped to component root
     *
     * @example
     * this.searchInput = this.getByPlaceholder('Search...');
     */
    protected getByPlaceholder(text: string | RegExp, options?: { exact?: boolean }): Locator {
        return this.root.getByPlaceholder(text, options);
    }

    /**
     * Get element by test ID relative to component root
     *
     * @protected
     * @param {string | RegExp} testId - Test ID value
     * @returns {Locator} Locator scoped to component root
     *
     * @example
     * this.submitBtn = this.getByTestId('submit-button');
     */
    protected getByTestId(testId: string | RegExp): Locator {
        return this.root.getByTestId(testId);
    }
}

