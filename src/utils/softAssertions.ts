/**
 * Soft Assertions Utility
 * Allows collecting multiple assertion failures before throwing
 * Useful for tests that need to verify multiple conditions
 */

export class SoftAssertions {
    private errors: string[] = [];

    /**
     * Assert a condition is true
     * @param condition - The condition to check
     * @param message - Error message if condition fails
     */
    assert(condition: boolean, message: string): void {
        if (!condition) {
            this.errors.push(message);
        }
    }

    /**
     * Assert two values are equal
     * @param actual - Actual value
     * @param expected - Expected value
     * @param message - Optional custom error message
     */
    assertEquals<T>(actual: T, expected: T, message?: string): void {
        if (actual !== expected) {
            this.errors.push(message || `Expected ${expected}, got ${actual}`);
        }
    }

    /**
     * Assert a string contains a substring
     * @param text - Text to search in
     * @param substring - Substring to find
     * @param message - Optional custom error message
     */
    assertContains(text: string, substring: string, message?: string): void {
        if (!text.includes(substring)) {
            this.errors.push(message || `"${text}" does not contain "${substring}"`);
        }
    }

    /**
     * Assert a string matches a regex pattern
     * @param text - Text to test
     * @param pattern - Regex pattern
     * @param message - Optional custom error message
     */
    assertMatches(text: string, pattern: RegExp, message?: string): void {
        if (!pattern.test(text)) {
            this.errors.push(message || `"${text}" does not match pattern ${pattern}`);
        }
    }

    /**
     * Assert a value is truthy
     * @param value - Value to check
     * @param message - Optional custom error message
     */
    assertTrue(value: any, message?: string): void {
        if (!value) {
            this.errors.push(message || `Expected truthy value, got ${value}`);
        }
    }

    /**
     * Assert a value is falsy
     * @param value - Value to check
     * @param message - Optional custom error message
     */
    assertFalse(value: any, message?: string): void {
        if (value) {
            this.errors.push(message || `Expected falsy value, got ${value}`);
        }
    }

    /**
     * Get all collected errors
     * @returns Array of error messages
     */
    getErrors(): string[] {
        return this.errors;
    }

    /**
     * Check if there are any errors
     * @returns True if there are errors
     */
    hasErrors(): boolean {
        return this.errors.length > 0;
    }

    /**
     * Get error count
     * @returns Number of errors
     */
    getErrorCount(): number {
        return this.errors.length;
    }

    /**
     * Throw an error if there are any collected errors
     * @throws Error with all collected error messages
     */
    throwIfErrors(): void {
        if (this.errors.length > 0) {
            const errorMessage = `${this.errors.length} assertion(s) failed:\n${this.errors.map((e, i) => `${i + 1}. ${e}`).join('\n')}`;
            throw new Error(errorMessage);
        }
    }

    /**
     * Clear all collected errors
     */
    clear(): void {
        this.errors = [];
    }

    /**
     * Get formatted error report
     * @returns Formatted error report string
     */
    getReport(): string {
        if (this.errors.length === 0) {
            return 'No errors';
        }
        return `${this.errors.length} error(s):\n${this.errors.map((e, i) => `  ${i + 1}. ${e}`).join('\n')}`;
    }
}

