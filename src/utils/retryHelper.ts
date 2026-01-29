/**
 * Retry Helper Utility
 * Provides smart retry mechanisms with exponential backoff
 */

export interface RetryOptions {
    maxAttempts?: number;
    delayMs?: number;
    backoff?: boolean;
    backoffMultiplier?: number;
    maxDelayMs?: number;
    onRetry?: (attempt: number, error: Error) => void;
    onSuccess?: (attempt: number) => void;
}

export class RetryHelper {
    /**
     * Retry an async function with exponential backoff
     * @param fn - Async function to retry
     * @param options - Retry options
     * @returns Result of the function
     * @throws Error if all attempts fail
     */
    static async retry<T>(
        fn: () => Promise<T>,
        options: RetryOptions = {}
    ): Promise<T> {
        const {
            maxAttempts = 3,
            delayMs = 1000,
            backoff = true,
            backoffMultiplier = 2,
            maxDelayMs = 30000,
            onRetry,
            onSuccess
        } = options;

        let lastError: Error | null = null;

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                const result = await fn();
                onSuccess?.(attempt);
                return result;
            } catch (error) {
                lastError = error as Error;

                if (attempt === maxAttempts) {
                    throw lastError;
                }

                onRetry?.(attempt, lastError);

                let delay = delayMs;
                if (backoff) {
                    delay = Math.min(delayMs * Math.pow(backoffMultiplier, attempt - 1), maxDelayMs);
                }

                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }

        throw lastError || new Error('Retry exhausted');
    }

    /**
     * Retry until a condition is met
     * @param fn - Async function to retry
     * @param condition - Condition to check
     * @param options - Retry options
     * @returns Result when condition is met
     * @throws Error if condition not met after max attempts
     */
    static async retryUntil<T>(
        fn: () => Promise<T>,
        condition: (result: T) => boolean,
        options: RetryOptions = {}
    ): Promise<T> {
        const {
            maxAttempts = 10,
            delayMs = 500,
            onRetry,
            onSuccess
        } = options;

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                const result = await fn();
                if (condition(result)) {
                    onSuccess?.(attempt);
                    return result;
                }

                if (attempt < maxAttempts) {
                    await new Promise(resolve => setTimeout(resolve, delayMs));
                }
            } catch (error) {
                onRetry?.(attempt, error as Error);
                if (attempt < maxAttempts) {
                    await new Promise(resolve => setTimeout(resolve, delayMs));
                }
            }
        }

        throw new Error(`Condition not met after ${maxAttempts} attempts`);
    }

    /**
     * Retry with custom backoff strategy
     * @param fn - Async function to retry
     * @param backoffFn - Function that returns delay for each attempt
     * @param maxAttempts - Maximum number of attempts
     * @returns Result of the function
     */
    static async retryWithBackoff<T>(
        fn: () => Promise<T>,
        backoffFn: (attempt: number) => number,
        maxAttempts: number = 3
    ): Promise<T> {
        let lastError: Error | null = null;

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                return await fn();
            } catch (error) {
                lastError = error as Error;

                if (attempt === maxAttempts) {
                    throw lastError;
                }

                const delay = backoffFn(attempt);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }

        throw lastError || new Error('Retry exhausted');
    }

    /**
     * Retry with linear backoff
     * @param fn - Async function to retry
     * @param delayMs - Initial delay in milliseconds
     * @param maxAttempts - Maximum number of attempts
     * @returns Result of the function
     */
    static async retryLinear<T>(
        fn: () => Promise<T>,
        delayMs: number = 1000,
        maxAttempts: number = 3
    ): Promise<T> {
        return this.retryWithBackoff(fn, (attempt) => delayMs * attempt, maxAttempts);
    }

    /**
     * Retry with exponential backoff
     * @param fn - Async function to retry
     * @param delayMs - Initial delay in milliseconds
     * @param maxAttempts - Maximum number of attempts
     * @returns Result of the function
     */
    static async retryExponential<T>(
        fn: () => Promise<T>,
        delayMs: number = 1000,
        maxAttempts: number = 3
    ): Promise<T> {
        return this.retryWithBackoff(fn, (attempt) => delayMs * Math.pow(2, attempt - 1), maxAttempts);
    }

    /**
     * Retry with fibonacci backoff
     * @param fn - Async function to retry
     * @param delayMs - Initial delay in milliseconds
     * @param maxAttempts - Maximum number of attempts
     * @returns Result of the function
     */
    static async retryFibonacci<T>(
        fn: () => Promise<T>,
        delayMs: number = 1000,
        maxAttempts: number = 3
    ): Promise<T> {
        const fibonacci = (n: number): number => {
            if (n <= 1) return 1;
            if (n === 2) return 1;
            return fibonacci(n - 1) + fibonacci(n - 2);
        };

        return this.retryWithBackoff(fn, (attempt) => delayMs * fibonacci(attempt), maxAttempts);
    }
}

