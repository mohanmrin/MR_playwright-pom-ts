/**
 * @fileoverview Modal Component for Dialog Interactions
 * @description Reusable component for modal/dialog interactions.
 * Demonstrates component-level encapsulation.
 * @module components/ModalComponent
 * @author Vicky
 * @version 1.0.0
 */

import {expect, Locator, Page} from '@playwright/test';
import {BaseComponent} from './BaseComponent';

/**
 * Modal Component for Dialog Interactions
 *
 * @class ModalComponent
 * @extends {BaseComponent}
 *
 * @description
 * ModalComponent provides methods for interacting with modal dialogs including
 * opening, closing, confirming, and canceling. Supports multiple close methods
 * (button, overlay click, Escape key).
 *
 * ## Features:
 * - Close via button, overlay, or Escape key
 * - Confirm and cancel actions
 * - Title and content getters
 * - Visibility assertions
 * - State checks
 *
 * @example
 * // Basic usage
 * const modal = new ModalComponent(page);
 * await modal.waitForVisible();
 * await modal.assertTitle('Confirm Delete');
 * await modal.confirm();
 *
 * @example
 * // Close modal different ways
 * await modal.close();           // Click close button
 * await modal.closeByOverlay();  // Click backdrop
 * await modal.closeByEscape();   // Press Escape key
 *
 * @see {@link BaseComponent} - Parent class
 */
export class ModalComponent extends BaseComponent {
    /**
     * Modal title/heading locator
     * @readonly
     * @type {Locator}
     */
    readonly title: Locator;

    /**
     * Modal content/body locator
     * @readonly
     * @type {Locator}
     */
    readonly content: Locator;

    /**
     * Close button (X) locator
     * @readonly
     * @type {Locator}
     */
    readonly closeButton: Locator;

    /**
     * Confirm/OK/Yes button locator
     * @readonly
     * @type {Locator}
     */
    readonly confirmButton: Locator;

    /**
     * Cancel/No button locator
     * @readonly
     * @type {Locator}
     */
    readonly cancelButton: Locator;

    /**
     * Modal overlay/backdrop locator
     * @readonly
     * @type {Locator}
     */
    readonly overlay: Locator;

    /**
     * Creates an instance of ModalComponent
     *
     * @constructor
     * @param {Page} page - Playwright Page instance
     * @param {string} [rootSelector='[role="dialog"]'] - CSS selector for modal root
     *
     * @example
     * const modal = new ModalComponent(page);
     * const customModal = new ModalComponent(page, '#my-modal');
     */
    constructor(page: Page, rootSelector: string = '[role="dialog"]') {
        super(page, rootSelector);

        // Initialize modal-specific locators
        this.title = this.getByRole('heading').or(this.locator('.modal-title'));
        this.content = this.locator('.modal-content').or(this.locator('.modal-body'));
        this.closeButton = this.getByRole('button', {name: /close/i}).or(this.locator('[aria-label="Close"]'));
        this.confirmButton = this.getByRole('button', {name: /confirm|ok|yes|submit/i});
        this.cancelButton = this.getByRole('button', {name: /cancel|no/i});
        this.overlay = page.locator('.modal-overlay').or(page.locator('.modal-backdrop'));
    }

    // ============ Modal Actions ============

    /**
     * Close modal by clicking the close button
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await modal.close();
     */
    async close(): Promise<void> {
        this.logger.info('Closing modal');
        await this.closeButton.click();
        await this.waitForHidden();
    }

    /**
     * Close modal by clicking the overlay/backdrop
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await modal.closeByOverlay();
     */
    async closeByOverlay(): Promise<void> {
        this.logger.info('Closing modal by clicking overlay');
        await this.overlay.click({position: {x: 10, y: 10}});
        await this.waitForHidden();
    }

    /**
     * Close modal by pressing the Escape key
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await modal.closeByEscape();
     */
    async closeByEscape(): Promise<void> {
        this.logger.info('Closing modal by pressing Escape');
        await this.page.keyboard.press('Escape');
        await this.waitForHidden();
    }

    /**
     * Click the confirm button
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await modal.confirm();
     */
    async confirm(): Promise<void> {
        this.logger.info('Confirming modal');
        await this.confirmButton.click();
    }

    /**
     * Click the cancel button and wait for modal to close
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await modal.cancel();
     */
    async cancel(): Promise<void> {
        this.logger.info('Canceling modal');
        await this.cancelButton.click();
        await this.waitForHidden();
    }

    // ============ Getter Methods ============

    /**
     * Get the modal title text
     *
     * @async
     * @returns {Promise<string>} The title text
     *
     * @example
     * const title = await modal.getTitle();
     */
    async getTitle(): Promise<string> {
        const text = await this.title.textContent();
        return text?.trim() || '';
    }

    /**
     * Get the modal content text
     *
     * @async
     * @returns {Promise<string>} The content text
     *
     * @example
     * const content = await modal.getContent();
     */
    async getContent(): Promise<string> {
        const text = await this.content.textContent();
        return text?.trim() || '';
    }

    // ============ Assertion Methods ============

    /**
     * Assert modal is open/visible
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await modal.assertOpen();
     */
    async assertOpen(): Promise<void> {
        await expect(this.root).toBeVisible();
    }

    /**
     * Assert modal is closed/hidden
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await modal.assertClosed();
     */
    async assertClosed(): Promise<void> {
        await expect(this.root).toBeHidden();
    }

    /**
     * Assert modal has expected title
     *
     * @async
     * @param {string | RegExp} expectedTitle - Expected title
     * @returns {Promise<void>}
     *
     * @example
     * await modal.assertTitle('Confirm Delete');
     */
    async assertTitle(expectedTitle: string | RegExp): Promise<void> {
        await expect(this.title).toHaveText(expectedTitle);
    }

    /**
     * Assert modal content contains text
     *
     * @async
     * @param {string} text - Text to find in content
     * @returns {Promise<void>}
     *
     * @example
     * await modal.assertContentContains('Are you sure?');
     */
    async assertContentContains(text: string): Promise<void> {
        await expect(this.content).toContainText(text);
    }

    /**
     * Assert confirm button is visible
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await modal.assertConfirmButtonVisible();
     */
    async assertConfirmButtonVisible(): Promise<void> {
        await expect(this.confirmButton).toBeVisible();
    }

    /**
     * Assert cancel button is visible
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await modal.assertCancelButtonVisible();
     */
    async assertCancelButtonVisible(): Promise<void> {
        await expect(this.cancelButton).toBeVisible();
    }

    // ============ State Check Methods ============

    /**
     * Check if modal is open
     *
     * @async
     * @returns {Promise<boolean>} True if modal is visible
     *
     * @example
     * if (await modal.isOpen()) { ... }
     */
    async isOpen(): Promise<boolean> {
        return await this.root.isVisible();
    }

    /**
     * Check if confirm button is enabled
     *
     * @async
     * @returns {Promise<boolean>} True if enabled
     *
     * @example
     * if (await modal.isConfirmEnabled()) { ... }
     */
    async isConfirmEnabled(): Promise<boolean> {
        return await this.confirmButton.isEnabled();
    }
}

