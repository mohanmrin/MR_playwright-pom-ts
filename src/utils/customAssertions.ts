/**
 * Custom Assertions Utility
 * Domain-specific assertion methods for common test scenarios
 */

import {expect, Locator} from '@playwright/test';

export class CustomAssertions {
    /**
     * Assert that a locator has exactly the expected number of elements
     * @param locator - The locator to check
     * @param expectedCount - Expected number of elements
     * @param message - Optional custom error message
     */
    static async assertElementCount(
        locator: Locator,
        expectedCount: number,
        message?: string
    ): Promise<void> {
        const count = await locator.count();
        expect(count, message || `Expected ${expectedCount} elements, found ${count}`).toBe(expectedCount);
    }

    /**
     * Assert that text content appears in a specific order
     * @param locator - The locator to check
     * @param expectedTexts - Array of expected texts in order
     */
    static async assertTextInOrder(
        locator: Locator,
        expectedTexts: string[]
    ): Promise<void> {
        const texts = await locator.allTextContents();
        expect(texts).toEqual(expectedTexts);
    }

    /**
     * Assert that all elements matched by locator are visible
     * @param locator - The locator to check
     */
    static async assertAllVisible(locator: Locator): Promise<void> {
        const count = await locator.count();
        for (let i = 0; i < count; i++) {
            await expect(locator.nth(i)).toBeVisible();
        }
    }

    /**
     * Assert that all elements matched by locator have non-empty text
     * @param locator - The locator to check
     */
    static async assertNoneEmpty(locator: Locator): Promise<void> {
        const texts = await locator.allTextContents();
        texts.forEach((text, index) => {
            expect(text.trim(), `Element ${index} has empty text`).not.toBe('');
        });
    }

    /**
     * Assert that an element has a specific attribute value
     * @param locator - The locator to check
     * @param attribute - The attribute name
     * @param expectedValue - The expected attribute value
     */
    static async assertAttributeValue(
        locator: Locator,
        attribute: string,
        expectedValue: string
    ): Promise<void> {
        const value = await locator.getAttribute(attribute);
        expect(value, `Attribute ${attribute} should be ${expectedValue}`).toBe(expectedValue);
    }

    /**
     * Assert that an element has a specific CSS class
     * @param locator - The locator to check
     * @param className - The class name to check
     */
    static async assertHasClass(locator: Locator, className: string): Promise<void> {
        const classes = await locator.getAttribute('class');
        expect(classes, `Element should have class ${className}`).toContain(className);
    }

    /**
     * Assert that an element does not have a specific CSS class
     * @param locator - The locator to check
     * @param className - The class name to check
     */
    static async assertNotHasClass(locator: Locator, className: string): Promise<void> {
        const classes = await locator.getAttribute('class');
        expect(classes, `Element should not have class ${className}`).not.toContain(className);
    }

    /**
     * Assert that all elements are hidden
     * @param locator - The locator to check
     */
    static async assertAllHidden(locator: Locator): Promise<void> {
        const count = await locator.count();
        for (let i = 0; i < count; i++) {
            await expect(locator.nth(i)).toBeHidden();
        }
    }

    /**
     * Assert that an element is enabled
     * @param locator - The locator to check
     */
    static async assertEnabled(locator: Locator): Promise<void> {
        await expect(locator).toBeEnabled();
    }

    /**
     * Assert that an element is disabled
     * @param locator - The locator to check
     */
    static async assertDisabled(locator: Locator): Promise<void> {
        await expect(locator).toBeDisabled();
    }

    /**
     * Assert that an element is checked (for checkboxes/radio buttons)
     * @param locator - The locator to check
     */
    static async assertChecked(locator: Locator): Promise<void> {
        await expect(locator).toBeChecked();
    }

    /**
     * Assert that an element is not checked
     * @param locator - The locator to check
     */
    static async assertNotChecked(locator: Locator): Promise<void> {
        await expect(locator).not.toBeChecked();
    }

    /**
     * Assert that text content contains all expected strings
     * @param locator - The locator to check
     * @param expectedStrings - Array of strings that should be present
     */
    static async assertContainsAll(
        locator: Locator,
        expectedStrings: string[]
    ): Promise<void> {
        const text = await locator.textContent();
        expectedStrings.forEach(str => {
            expect(text, `Text should contain "${str}"`).toContain(str);
        });
    }

    /**
     * Assert that element count is greater than expected
     * @param locator - The locator to check
     * @param minCount - Minimum expected count
     */
    static async assertElementCountGreaterThan(
        locator: Locator,
        minCount: number
    ): Promise<void> {
        const count = await locator.count();
        expect(count, `Expected more than ${minCount} elements, found ${count}`).toBeGreaterThan(minCount);
    }

    /**
     * Assert that element count is less than expected
     * @param locator - The locator to check
     * @param maxCount - Maximum expected count
     */
    static async assertElementCountLessThan(
        locator: Locator,
        maxCount: number
    ): Promise<void> {
        const count = await locator.count();
        expect(count, `Expected less than ${maxCount} elements, found ${count}`).toBeLessThan(maxCount);
    }
}

