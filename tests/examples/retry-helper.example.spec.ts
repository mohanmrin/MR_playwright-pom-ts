/**
 * Example: Retry Helper
 * Demonstrates smart retry mechanisms with different backoff strategies
 */

import {expect, test} from '@playwright/test';
import {RetryHelper} from '../../src/utils/retryHelper';

test.describe('Retry Helper Examples', () => {
    test('should retry with exponential backoff', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        let attempts = 0;

        // Retry with exponential backoff
        const result = await RetryHelper.retry(
            async () => {
                attempts++;
                if (attempts < 2) {
                    throw new Error('Simulated failure');
                }
                return 'Success';
            },
            {
                maxAttempts: 3,
                delayMs: 100,
                backoff: true,
                onRetry: (attempt, error) => {
                    console.log(`Retry attempt ${attempt}: ${error.message}`);
                },
                onSuccess: (attempt) => {
                    console.log(`Succeeded on attempt ${attempt}`);
                }
            }
        );

        expect(result).toBe('Success');
        expect(attempts).toBe(2);
    });

    test('should retry until condition is met', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        let counter = 0;

        // Retry until condition is met
        const result = await RetryHelper.retryUntil(
            async () => {
                counter++;
                return counter;
            },
            (value) => value >= 3,
            {
                maxAttempts: 5,
                delayMs: 50
            }
        );

        expect(result).toBe(3);
    });

    test('should retry with linear backoff', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        let attempts = 0;

        const result = await RetryHelper.retryLinear(
            async () => {
                attempts++;
                if (attempts < 2) {
                    throw new Error('Simulated failure');
                }
                return 'Success';
            },
            100,
            3
        );

        expect(result).toBe('Success');
    });

    test('should retry with exponential backoff strategy', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        let attempts = 0;

        const result = await RetryHelper.retryExponential(
            async () => {
                attempts++;
                if (attempts < 2) {
                    throw new Error('Simulated failure');
                }
                return 'Success';
            },
            100,
            3
        );

        expect(result).toBe('Success');
    });

    test('should retry with fibonacci backoff', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        let attempts = 0;

        const result = await RetryHelper.retryFibonacci(
            async () => {
                attempts++;
                if (attempts < 2) {
                    throw new Error('Simulated failure');
                }
                return 'Success';
            },
            100,
            3
        );

        expect(result).toBe('Success');
    });

    test('should retry with custom backoff function', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        let attempts = 0;

        // Custom backoff: 100ms, 200ms, 300ms
        const result = await RetryHelper.retryWithBackoff(
            async () => {
                attempts++;
                if (attempts < 2) {
                    throw new Error('Simulated failure');
                }
                return 'Success';
            },
            (attempt) => attempt * 100,
            3
        );

        expect(result).toBe('Success');
    });

    test('should fail after max attempts', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        let attempts = 0;

        try {
            await RetryHelper.retry(
                async () => {
                    attempts++;
                    throw new Error('Always fails');
                },
                {
                    maxAttempts: 2,
                    delayMs: 50
                }
            );
            throw new Error('Should have thrown');
        } catch (error) {
            expect(attempts).toBe(2);
            expect((error as Error).message).toBe('Always fails');
        }
    });

    test('should retry element click with backoff', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        const input = page.locator('.new-todo');

        // Retry clicking with backoff
        await RetryHelper.retry(
            () => input.click(),
            {
                maxAttempts: 3,
                delayMs: 100,
                backoff: true
            }
        );

        expect(await input.isVisible()).toBeTruthy();
    });

    test('should retry with max delay cap', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        let attempts = 0;

        try {
            await RetryHelper.retry(
                async () => {
                    attempts++;
                    throw new Error('Always fails');
                },
                {
                    maxAttempts: 5,
                    delayMs: 100,
                    backoff: true,
                    maxDelayMs: 500 // Cap max delay at 500ms
                }
            );
        } catch (error) {
            expect(attempts).toBe(5);
        }
    });

    test('should retry until element appears', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        const input = page.locator('.new-todo');

        // Retry until element is visible
        await RetryHelper.retryUntil(
            async () => {
                return await input.isVisible();
            },
            (isVisible) => isVisible === true,
            {
                maxAttempts: 5,
                delayMs: 100
            }
        );

        expect(await input.isVisible()).toBeTruthy();
    });
});

