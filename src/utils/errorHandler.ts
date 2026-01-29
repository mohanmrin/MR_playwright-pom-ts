/**
 * Error Handler & Recovery Utility
 */
export enum ErrorCategory {
    NETWORK = 'NETWORK',
    TIMEOUT = 'TIMEOUT',
    ELEMENT_NOT_FOUND = 'ELEMENT_NOT_FOUND',
    NAVIGATION = 'NAVIGATION',
    ASSERTION = 'ASSERTION',
    AUTHENTICATION = 'AUTHENTICATION',
    VALIDATION = 'VALIDATION',
    UNKNOWN = 'UNKNOWN'
}

export interface ErrorContext {
    category: ErrorCategory;
    message: string;
    originalError: Error;
    timestamp: Date;
}

export interface RetryOptions {
    maxAttempts?: number;
    delayMs?: number;
    backoff?: boolean;
    maxDelayMs?: number;
    onRetry?: (attempt: number, error: Error) => void;
    onSuccess?: (attempt: number) => void;
    shouldRetry?: (error: Error) => boolean;
}

export class ErrorHandler {
    static categorizeError(error: Error): ErrorCategory {
        const msg = error.message.toLowerCase();
        if (msg.includes('network')) return ErrorCategory.NETWORK;
        if (msg.includes('timeout')) return ErrorCategory.TIMEOUT;
        if (msg.includes('not found') || msg.includes('no element matches')) return ErrorCategory.ELEMENT_NOT_FOUND;
        if (msg.includes('navigation')) return ErrorCategory.NAVIGATION;
        if (msg.includes('assert')) return ErrorCategory.ASSERTION;
        if (msg.includes('auth')) return ErrorCategory.AUTHENTICATION;
        if (msg.includes('valid')) return ErrorCategory.VALIDATION;
        return ErrorCategory.UNKNOWN;
    }

    static getErrorContext(error: Error): ErrorContext {
        return {
            category: this.categorizeError(error),
            message: error.message,
            originalError: error,
            timestamp: new Date()
        };
    }

    static async retry<T>(fn: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
        const {
            maxAttempts = 3,
            delayMs = 100,
            backoff = true,
            maxDelayMs = 5000,
            onRetry,
            onSuccess,
            shouldRetry = () => true
        } = options;
        let lastError: Error | null = null;
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                const result = await fn();
                onSuccess?.(attempt);
                return result;
            } catch (error) {
                lastError = error as Error;
                if (attempt < maxAttempts && shouldRetry(lastError)) {
                    onRetry?.(attempt, lastError);
                    let delay = delayMs;
                    if (backoff) delay = Math.min(delayMs * Math.pow(2, attempt - 1), maxDelayMs);
                    await new Promise(resolve => setTimeout(resolve, delay));
                }
            }
        }
        throw lastError || new Error('Retry failed');
    }

    static isRetryable(error: Error): boolean {
        const cat = this.categorizeError(error);
        return [ErrorCategory.NETWORK, ErrorCategory.TIMEOUT, ErrorCategory.ELEMENT_NOT_FOUND].includes(cat);
    }

    static getRecoverySuggestion(error: Error): string {
        const cat = this.categorizeError(error);
        switch (cat) {
            case ErrorCategory.NETWORK:
                return 'Check network connectivity and retry';
            case ErrorCategory.TIMEOUT:
                return 'Increase timeout or check page load performance';
            case ErrorCategory.ELEMENT_NOT_FOUND:
                return 'Verify element selector and wait for element to appear';
            case ErrorCategory.NAVIGATION:
                return 'Check URL and navigation flow';
            case ErrorCategory.AUTHENTICATION:
                return 'Verify authentication credentials and session';
            default:
                return 'Check error details and retry';
        }
    }
}
