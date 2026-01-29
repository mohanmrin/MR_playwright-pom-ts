/**
 * @fileoverview Form Component for Form Interactions
 * @description Reusable component for form handling, validation, and submission.
 * @module components/FormComponent
 * @author Vicky
 * @version 1.0.0
 */

import {expect, Locator, Page} from '@playwright/test';
import {BaseComponent} from './BaseComponent';

/**
 * Form Field Definition
 *
 * @interface FormField
 * @description Defines a form field for bulk form filling operations.
 *
 * @property {string} name - Field label or name
 * @property {string | boolean | string[]} value - Value to set
 * @property {'text' | 'select' | 'checkbox' | 'radio' | 'file'} [type] - Field type
 *
 * @example
 * const fields: FormField[] = [
 *   { name: 'Email', value: 'test@example.com', type: 'text' },
 *   { name: 'Country', value: 'US', type: 'select' },
 *   { name: 'Subscribe', value: true, type: 'checkbox' }
 * ];
 */
interface FormField {
    name: string;
    value: string | boolean | string[];
    type?: 'text' | 'select' | 'checkbox' | 'radio' | 'file';
}

/**
 * Form Component for Form Interactions
 *
 * @class FormComponent
 * @extends {BaseComponent}
 *
 * @description
 * FormComponent provides methods for interacting with HTML forms including
 * filling fields, selecting options, checking boxes, uploading files,
 * and handling form submission and validation.
 *
 * ## Features:
 * - Fill text inputs by label, placeholder, or name
 * - Select dropdown options
 * - Check/uncheck checkboxes
 * - Select radio buttons
 * - Upload files
 * - Bulk form filling
 * - Form submission and reset
 * - Error and success message handling
 *
 * @example
 * // Basic usage
 * const form = new FormComponent(page, '#contact-form');
 * await form.fillByLabel('Name', 'John Doe');
 * await form.fillByLabel('Email', 'john@example.com');
 * await form.submit();
 * await form.assertSuccess('Form submitted successfully');
 *
 * @example
 * // Bulk form filling
 * await form.fillForm([
 *   { name: 'Name', value: 'John Doe' },
 *   { name: 'Email', value: 'john@example.com' },
 *   { name: 'Country', value: 'US', type: 'select' },
 *   { name: 'Subscribe', value: true, type: 'checkbox' }
 * ]);
 *
 * @see {@link BaseComponent} - Parent class
 * @see {@link FormField} - Field definition interface
 */
export class FormComponent extends BaseComponent {
    /**
     * Submit button locator
     * @readonly
     * @type {Locator}
     */
    readonly submitButton: Locator;

    /**
     * Reset button locator
     * @readonly
     * @type {Locator}
     */
    readonly resetButton: Locator;

    /**
     * Form error messages locator
     * @readonly
     * @type {Locator}
     */
    readonly formErrors: Locator;

    /**
     * Success message locator
     * @readonly
     * @type {Locator}
     */
    readonly successMessage: Locator;

    /**
     * Creates an instance of FormComponent
     *
     * @constructor
     * @param {Page} page - Playwright Page instance
     * @param {string} [rootSelector='form'] - CSS selector for the form element
     *
     * @example
     * const form = new FormComponent(page);
     * const contactForm = new FormComponent(page, '#contact-form');
     */
    constructor(page: Page, rootSelector: string = 'form') {
        super(page, rootSelector);

        // Initialize form locators
        this.submitButton = this.getByRole('button', {name: /submit|save|send/i});
        this.resetButton = this.getByRole('button', {name: /reset|clear/i});
        this.formErrors = this.locator('.form-error, .error-message, [role="alert"]');
        this.successMessage = this.locator('.success-message, .form-success');
    }

    // ============ Form Actions ============

    /**
     * Fill a text input by its label
     *
     * @async
     * @param {string} label - The label text of the input
     * @param {string} value - Value to fill
     * @returns {Promise<void>}
     *
     * @example
     * await form.fillByLabel('Email', 'test@example.com');
     */
    async fillByLabel(label: string, value: string): Promise<void> {
        this.logger.debug(`Filling field "${label}" with value`);
        await this.getByLabel(label).fill(value);
    }

    /**
     * Fill a text input by its placeholder
     *
     * @async
     * @param {string} placeholder - The placeholder text
     * @param {string} value - Value to fill
     * @returns {Promise<void>}
     *
     * @example
     * await form.fillByPlaceholder('Enter your email', 'test@example.com');
     */
    async fillByPlaceholder(placeholder: string, value: string): Promise<void> {
        this.logger.debug(`Filling field with placeholder "${placeholder}"`);
        await this.getByPlaceholder(placeholder).fill(value);
    }

    /**
     * Fill a text input by its name attribute
     *
     * @async
     * @param {string} name - The name attribute value
     * @param {string} value - Value to fill
     * @returns {Promise<void>}
     *
     * @example
     * await form.fillByName('email', 'test@example.com');
     */
    async fillByName(name: string, value: string): Promise<void> {
        this.logger.debug(`Filling field "${name}" with value`);
        await this.locator(`[name="${name}"]`).fill(value);
    }

    /**
     * Select option from a dropdown by label
     *
     * @async
     * @param {string} label - The label of the select element
     * @param {string | string[]} value - Value(s) to select
     * @returns {Promise<void>}
     *
     * @example
     * await form.selectByLabel('Country', 'US');
     */
    async selectByLabel(label: string, value: string | string[]): Promise<void> {
        this.logger.debug(`Selecting "${value}" in "${label}"`);
        await this.getByLabel(label).selectOption(value);
    }

    /**
     * Check a checkbox by its label
     *
     * @async
     * @param {string} label - The label of the checkbox
     * @returns {Promise<void>}
     *
     * @example
     * await form.checkByLabel('I agree to terms');
     */
    async checkByLabel(label: string): Promise<void> {
        this.logger.debug(`Checking "${label}"`);
        await this.getByLabel(label).check();
    }

    /**
     * Uncheck a checkbox by its label
     *
     * @async
     * @param {string} label - The label of the checkbox
     * @returns {Promise<void>}
     *
     * @example
     * await form.uncheckByLabel('Subscribe to newsletter');
     */
    async uncheckByLabel(label: string): Promise<void> {
        this.logger.debug(`Unchecking "${label}"`);
        await this.getByLabel(label).uncheck();
    }

    /**
     * Select a radio button by its label
     *
     * @async
     * @param {string} label - The label of the radio button
     * @returns {Promise<void>}
     *
     * @example
     * await form.selectRadioByLabel('Credit Card');
     */
    async selectRadioByLabel(label: string): Promise<void> {
        this.logger.debug(`Selecting radio "${label}"`);
        await this.getByLabel(label).check();
    }

    /**
     * Upload file(s) to a file input by label
     *
     * @async
     * @param {string} label - The label of the file input
     * @param {string | string[]} filePath - Path(s) to file(s)
     * @returns {Promise<void>}
     *
     * @example
     * await form.uploadFileByLabel('Resume', './resume.pdf');
     */
    async uploadFileByLabel(label: string, filePath: string | string[]): Promise<void> {
        this.logger.debug(`Uploading file to "${label}"`);
        await this.getByLabel(label).setInputFiles(filePath);
    }

    /**
     * Fill multiple form fields at once
     *
     * @async
     * @param {FormField[]} fields - Array of field definitions
     * @returns {Promise<void>}
     *
     * @description
     * Fills multiple fields based on their type. Supports text, select,
     * checkbox, radio, and file inputs.
     *
     * @example
     * await form.fillForm([
     *   { name: 'Name', value: 'John Doe' },
     *   { name: 'Country', value: 'US', type: 'select' },
     *   { name: 'Subscribe', value: true, type: 'checkbox' }
     * ]);
     */
    async fillForm(fields: FormField[]): Promise<void> {
        this.logger.info(`Filling form with ${fields.length} fields`);

        for (const field of fields) {
            const locator = this.getByLabel(field.name);

            switch (field.type) {
                case 'select':
                    await locator.selectOption(field.value as string | string[]);
                    break;
                case 'checkbox':
                    if (field.value) {
                        await locator.check();
                    } else {
                        await locator.uncheck();
                    }
                    break;
                case 'radio':
                    await locator.check();
                    break;
                case 'file':
                    await locator.setInputFiles(field.value as string | string[]);
                    break;
                default:
                    await locator.fill(field.value as string);
            }
        }
    }

    /**
     * Submit the form
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await form.submit();
     */
    async submit(): Promise<void> {
        this.logger.info('Submitting form');
        await this.submitButton.click();
    }

    /**
     * Reset the form
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await form.reset();
     */
    async reset(): Promise<void> {
        this.logger.info('Resetting form');
        await this.resetButton.click();
    }

    /**
     * Clear all text inputs in the form
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await form.clearAllInputs();
     */
    async clearAllInputs(): Promise<void> {
        const inputs = this.locator('input[type="text"], input[type="email"], input[type="password"], textarea');
        const count = await inputs.count();

        for (let i = 0; i < count; i++) {
            await inputs.nth(i).clear();
        }
    }

    // ============ Getter Methods ============

    /**
     * Get the value of a field by its label
     *
     * @async
     * @param {string} label - The label of the field
     * @returns {Promise<string>} The field value
     *
     * @example
     * const email = await form.getFieldValue('Email');
     */
    async getFieldValue(label: string): Promise<string> {
        return await this.getByLabel(label).inputValue();
    }

    /**
     * Get all error messages
     *
     * @async
     * @returns {Promise<string[]>} Array of error message texts
     *
     * @example
     * const errors = await form.getErrors();
     */
    async getErrors(): Promise<string[]> {
        return await this.formErrors.allTextContents();
    }

    /**
     * Get the success message text
     *
     * @async
     * @returns {Promise<string>} Success message text
     *
     * @example
     * const message = await form.getSuccessMessage();
     */
    async getSuccessMessage(): Promise<string> {
        const text = await this.successMessage.textContent();
        return text?.trim() || '';
    }

    // ============ Assertion Methods ============

    /**
     * Assert form has no validation errors
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await form.assertNoErrors();
     */
    async assertNoErrors(): Promise<void> {
        await expect(this.formErrors).toHaveCount(0);
    }

    /**
     * Assert form has validation errors
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await form.assertHasErrors();
     */
    async assertHasErrors(): Promise<void> {
        await expect(this.formErrors.first()).toBeVisible();
    }

    /**
     * Assert a specific error message is displayed
     *
     * @async
     * @param {string | RegExp} message - Expected error message
     * @returns {Promise<void>}
     *
     * @example
     * await form.assertError('Email is required');
     */
    async assertError(message: string | RegExp): Promise<void> {
        await expect(this.formErrors.filter({hasText: message})).toBeVisible();
    }

    /**
     * Assert success message is displayed
     *
     * @async
     * @param {string | RegExp} [message] - Optional expected message
     * @returns {Promise<void>}
     *
     * @example
     * await form.assertSuccess();
     * await form.assertSuccess('Form submitted successfully');
     */
    async assertSuccess(message?: string | RegExp): Promise<void> {
        await expect(this.successMessage).toBeVisible();
        if (message) {
            await expect(this.successMessage).toHaveText(message);
        }
    }

    /**
     * Assert a field has a specific value
     *
     * @async
     * @param {string} label - The field label
     * @param {string | RegExp} value - Expected value
     * @returns {Promise<void>}
     *
     * @example
     * await form.assertFieldValue('Email', 'test@example.com');
     */
    async assertFieldValue(label: string, value: string | RegExp): Promise<void> {
        await expect(this.getByLabel(label)).toHaveValue(value);
    }

    /**
     * Assert a checkbox is checked
     *
     * @async
     * @param {string} label - The checkbox label
     * @returns {Promise<void>}
     *
     * @example
     * await form.assertChecked('I agree to terms');
     */
    async assertChecked(label: string): Promise<void> {
        await expect(this.getByLabel(label)).toBeChecked();
    }

    /**
     * Assert a checkbox is unchecked
     *
     * @async
     * @param {string} label - The checkbox label
     * @returns {Promise<void>}
     *
     * @example
     * await form.assertUnchecked('Subscribe');
     */
    async assertUnchecked(label: string): Promise<void> {
        await expect(this.getByLabel(label)).not.toBeChecked();
    }

    /**
     * Assert submit button is enabled
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await form.assertSubmitEnabled();
     */
    async assertSubmitEnabled(): Promise<void> {
        await expect(this.submitButton).toBeEnabled();
    }

    /**
     * Assert submit button is disabled
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await form.assertSubmitDisabled();
     */
    async assertSubmitDisabled(): Promise<void> {
        await expect(this.submitButton).toBeDisabled();
    }
}

