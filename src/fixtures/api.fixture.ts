/**
 * @fileoverview API Testing Fixtures for Playwright
 * @description Fixtures for API testing with request context.
 * Demonstrates API testing integration with Playwright.
 * @module fixtures/api.fixture
 * @author Vicky
 * @version 1.0.0
 */

import {APIRequestContext, APIResponse, expect, test as base} from '@playwright/test';
import {Logger} from '../utils/logger';
import type {ApiResponse} from '../types';

/**
 * API fixtures type definition
 *
 * @typedef {Object} ApiFixtures
 * @property {APIRequestContext} apiContext - API request context
 * @property {ApiHelper} api - API helper with common methods
 * @property {APIRequestContext} authenticatedApi - Authenticated API context
 */
type ApiFixtures = {
    // API request context
    apiContext: APIRequestContext;

    // API helper methods
    api: ApiHelper;

    // Authenticated API context
    authenticatedApi: APIRequestContext;
};

/**
 * API Helper class for common API operations
 *
 * @class ApiHelper
 *
 * @description
 * Provides convenient methods for making HTTP requests and asserting responses.
 *
 * @example
 * const response = await api.get<User[]>('/users');
 * api.assertSuccess(response);
 */
class ApiHelper {
    /**
     * Playwright API request context
     * @private
     * @readonly
     * @type {APIRequestContext}
     */
    private readonly request: APIRequestContext;

    /**
     * Logger instance
     * @private
     * @readonly
     * @type {Logger}
     */
    private readonly logger: Logger;

    /**
     * Base URL for API requests
     * @private
     * @readonly
     * @type {string}
     */
    private readonly baseUrl: string;

    /**
     * Creates an ApiHelper instance
     *
     * @param {APIRequestContext} request - Playwright API request context
     * @param {string} baseUrl - Base URL for API requests
     */
    constructor(request: APIRequestContext, baseUrl: string) {
        this.request = request;
        this.logger = new Logger('API');
        this.baseUrl = baseUrl;
    }

    /**
     * Perform GET request
     *
     * @async
     * @template T - Response data type
     * @param {string} endpoint - API endpoint
     * @param {Object} [options] - Request options
     * @param {Record<string, string>} [options.headers] - Request headers
     * @returns {Promise<ApiResponse<T>>} API response
     */
    async get<T>(endpoint: string, options?: { headers?: Record<string, string> }): Promise<ApiResponse<T>> {
        this.logger.debug(`GET ${endpoint}`);
        const response = await this.request.get(`${this.baseUrl}${endpoint}`, {
            headers: options?.headers,
        });
        return this.parseResponse<T>(response);
    }

    /**
     * Perform POST request
     *
     * @async
     * @template T - Response data type
     * @param {string} endpoint - API endpoint
     * @param {unknown} [data] - Request body
     * @param {Object} [options] - Request options
     * @returns {Promise<ApiResponse<T>>} API response
     */
    async post<T>(endpoint: string, data?: unknown, options?: {
        headers?: Record<string, string>
    }): Promise<ApiResponse<T>> {
        this.logger.debug(`POST ${endpoint}`);
        const response = await this.request.post(`${this.baseUrl}${endpoint}`, {
            data,
            headers: options?.headers,
        });
        return this.parseResponse<T>(response);
    }

    /**
     * Perform PUT request
     *
     * @async
     * @template T - Response data type
     * @param {string} endpoint - API endpoint
     * @param {unknown} [data] - Request body
     * @param {Object} [options] - Request options
     * @returns {Promise<ApiResponse<T>>} API response
     */
    async put<T>(endpoint: string, data?: unknown, options?: {
        headers?: Record<string, string>
    }): Promise<ApiResponse<T>> {
        this.logger.debug(`PUT ${endpoint}`);
        const response = await this.request.put(`${this.baseUrl}${endpoint}`, {
            data,
            headers: options?.headers,
        });
        return this.parseResponse<T>(response);
    }

    /**
     * Perform PATCH request
     *
     * @async
     * @template T - Response data type
     * @param {string} endpoint - API endpoint
     * @param {unknown} [data] - Request body
     * @param {Object} [options] - Request options
     * @returns {Promise<ApiResponse<T>>} API response
     */
    async patch<T>(endpoint: string, data?: unknown, options?: {
        headers?: Record<string, string>
    }): Promise<ApiResponse<T>> {
        this.logger.debug(`PATCH ${endpoint}`);
        const response = await this.request.patch(`${this.baseUrl}${endpoint}`, {
            data,
            headers: options?.headers,
        });
        return this.parseResponse<T>(response);
    }

    /**
     * Perform DELETE request
     *
     * @async
     * @template T - Response data type
     * @param {string} endpoint - API endpoint
     * @param {Object} [options] - Request options
     * @returns {Promise<ApiResponse<T>>} API response
     */
    async delete<T>(endpoint: string, options?: { headers?: Record<string, string> }): Promise<ApiResponse<T>> {
        this.logger.debug(`DELETE ${endpoint}`);
        const response = await this.request.delete(`${this.baseUrl}${endpoint}`, {
            headers: options?.headers,
        });
        return this.parseResponse<T>(response);
    }

    /**
     * Assert response has expected status code
     *
     * @param {ApiResponse<unknown>} response - API response
     * @param {number} expectedStatus - Expected status code
     */
    assertStatus(response: ApiResponse<unknown>, expectedStatus: number): void {
        expect(response.status).toBe(expectedStatus);
    }

    /**
     * Assert response is successful (2xx status)
     *
     * @param {ApiResponse<unknown>} response - API response
     */
    assertSuccess(response: ApiResponse<unknown>): void {
        expect(response.status).toBeGreaterThanOrEqual(200);
        expect(response.status).toBeLessThan(300);
    }

    /**
     * Assert response is an error (4xx or 5xx status)
     *
     * @param {ApiResponse<unknown>} response - API response
     * @param {number} [expectedStatus] - Expected error status code
     */
    assertError(response: ApiResponse<unknown>, expectedStatus?: number): void {
        expect(response.status).toBeGreaterThanOrEqual(400);
        if (expectedStatus) {
            expect(response.status).toBe(expectedStatus);
        }
    }

    /**
     * Parse API response
     *
     * @private
     * @async
     * @template T - Response data type
     * @param {APIResponse} response - Playwright API response
     * @returns {Promise<ApiResponse<T>>} Parsed API response
     */
    private async parseResponse<T>(response: APIResponse): Promise<ApiResponse<T>> {
        const status = response.status();
        const statusText = response.statusText();
        const headers = response.headers();

        let data: T;
        try {
            data = await response.json();
        } catch {
            data = await response.text() as unknown as T;
        }

        this.logger.debug(`Response: ${status} ${statusText}`);

        return {status, statusText, data, headers};
    }
}

/**
 * Extended test with API fixtures
 *
 * @description
 * Provides API request context and helper methods for API testing.
 *
 * @example
 * import { test, expect } from './fixtures/api.fixture';
 *
 * test('get users', async ({ api }) => {
 *   const response = await api.get<User[]>('/users');
 *   api.assertSuccess(response);
 * });
 */
export const test = base.extend<ApiFixtures>({
    /**
     * API request context fixture
     * Creates a new API request context with default headers
     */
    apiContext: async ({playwright}, use) => {
        const apiContext = await playwright.request.newContext({
            baseURL: process.env.API_URL || 'https://jsonplaceholder.typicode.com',
            extraHTTPHeaders: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
        });

        await use(apiContext);
        await apiContext.dispose();
    },

    /**
     * API helper fixture with common methods
     * Provides convenient methods for HTTP requests
     */
    api: async ({apiContext}, use) => {
        const baseUrl = process.env.API_URL || 'https://jsonplaceholder.typicode.com';
        const api = new ApiHelper(apiContext, baseUrl);
        await use(api);
    },

    /**
     * Authenticated API context fixture
     * Creates API context with Bearer token authentication
     */
    authenticatedApi: async ({playwright}, use) => {
        const authToken = process.env.API_TOKEN || 'test-token';

        const apiContext = await playwright.request.newContext({
            baseURL: process.env.API_URL || 'https://jsonplaceholder.typicode.com',
            extraHTTPHeaders: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`,
            },
        });

        await use(apiContext);
        await apiContext.dispose();
    },
});

export {expect};

