/**
 * Example: Error Handler & Recovery
 * Demonstrates error categorization and recovery strategies
 */

import {expect, test} from '@playwright/test';
import {ErrorCategory, ErrorHandler} from '../../src/utils/errorHandler';

test.describe('Error Handler Examples', () => {
    test('should categorize network errors', () => {
        const error = new Error('Network request failed');
        const category = ErrorHandler.categorizeError(error);
        expect(category).toBe(ErrorCategory.NETWORK);
    });

    test('should categorize timeout errors', () => {
        const error = new Error('Timeout 30000ms exceeded');
        const category = ErrorHandler.categorizeError(error);
        expect(category).toBe(ErrorCategory.TIMEOUT);
    });

    test('should categorize element not found errors', () => {
        const error = new Error('locator.click: No element matches the locator');
        const category = ErrorHandler.categorizeError(error);
        expect(category).toBe(ErrorCategory.ELEMENT_NOT_FOUND);
    });

    test('should categorize navigation errors', () => {
        const error = new Error('Navigation to invalid URL');
        const category = ErrorHandler.categorizeError(error);
        expect(category).toBe(ErrorCategory.NAVIGATION);
    });

    test('should categorize assertion errors', () => {
        const error = new Error('Assertion failed: expected true but got false');
        const category = ErrorHandler.categorizeError(error);
        expect(category).toBe(ErrorCategory.ASSERTION);
    });

    test('should get error context', () => {
        const error = new Error('Test error');
        const context = ErrorHandler.getErrorContext(error);
        expect(context.message).toBe('Test error');
        expect(context.originalError).toBe(error);
        expect(context.timestamp).toBeTruthy();
    });

    test('should retry with exponential backoff', async () => {
        let attempts = 0;
        const result = await ErrorHandler.retry(
            async () => {
                attempts++;
                if (attempts < 3) throw new Error('Simulated failure');
                return 'success';
            },
            {maxAttempts: 5, delayMs: 10, backoff: true}
        );
        expect(result).toBe('success');
        expect(attempts).toBe(3);
    });

    test('should retry with custom delay', async () => {
        let attempts = 0;
        const result = await ErrorHandler.retry(
            async () => {
                attempts++;
                if (attempts < 2) throw new Error('Failure');
                return 'success';
            },
            {maxAttempts: 3, delayMs: 10, backoff: false}
        );
        expect(result).toBe('success');
    });

    test('should fail after max attempts', async () => {
        let attempts = 0;
        try {
            await ErrorHandler.retry(
                async () => {
                    attempts++;
                    throw new Error('Always fails');
                },
                {maxAttempts: 2, delayMs: 10}
            );
            throw new Error('Should have thrown');
        } catch (error) {
            expect(attempts).toBe(2);
        }
    });

    test('should call onRetry callback', async () => {
        const retries: number[] = [];
        try {
            await ErrorHandler.retry(
                async () => {
                    throw new Error('Failure');
                },
                {
                    maxAttempts: 3,
                    delayMs: 10,
                    onRetry: (attempt) => {
                        retries.push(attempt);
                    }
                }
            );
        } catch (error) {
            // Expected to fail
        }
        expect(retries).toEqual([1, 2]);
    });

    test('should call onSuccess callback', async () => {
        let successAttempt = 0;
        let attempts = 0;
        await ErrorHandler.retry(
            async () => {
                attempts++;
                if (attempts < 2) throw new Error('Failure');
                return 'success';
            },
            {
                maxAttempts: 3,
                delayMs: 10,
                onSuccess: (attempt) => {
                    successAttempt = attempt;
                }
            }
        );
        expect(successAttempt).toBe(2);
    });

    test('should check if error is retryable', () => {
        const networkError = new Error('Network failed');
        const assertionError = new Error('Assertion failed');
        expect(ErrorHandler.isRetryable(networkError)).toBe(true);
        expect(ErrorHandler.isRetryable(assertionError)).toBe(false);
    });

    test('should get recovery suggestion', () => {
        const timeoutError = new Error('Timeout exceeded');
        const suggestion = ErrorHandler.getRecoverySuggestion(timeoutError);
        expect(suggestion).toContain('timeout');
    });
});
