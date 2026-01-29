/**
 * @fileoverview Network Helper Utility for Network Operations
 * @description Handles network interception, mocking, and HAR recording.
 * Demonstrates Playwright's network capabilities.
 * @module utils/networkHelper
 * @author Vicky
 * @version 1.0.0
 */

import {Page, Request, Response} from '@playwright/test';
import {Logger} from './logger';
import type {MockRoute} from '../types';

/**
 * Logger instance for network operations
 * @constant
 * @type {Logger}
 */
const logger = new Logger('NetworkHelper');

/**
 * Mock a network request with a custom response
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @param {string | RegExp} urlPattern - URL pattern to match
 * @param {Object} response - Response configuration
 * @param {number} [response.status=200] - HTTP status code
 * @param {unknown} [response.body] - Response body
 * @param {Record<string, string>} [response.headers] - Response headers
 * @param {string} [response.contentType='application/json'] - Content type
 * @returns {Promise<void>}
 *
 * @example
 * // Mock API response
 * await mockRoute(page, '**' + '/api/users', {
 *   status: 200,
 *   body: [{ id: 1, name: 'John' }]
 * });
 */
export async function mockRoute(
    page: Page,
    urlPattern: string | RegExp,
    response: {
        status?: number;
        body?: unknown;
        headers?: Record<string, string>;
        contentType?: string;
    }
): Promise<void> {
    await page.route(urlPattern, async (route) => {
        logger.debug(`Mocking route: ${route.request().url()}`);

        await route.fulfill({
            status: response.status || 200,
            contentType: response.contentType || 'application/json',
            headers: response.headers,
            body: typeof response.body === 'string'
                ? response.body
                : JSON.stringify(response.body),
        });
    });
}

/**
 * Mock multiple routes at once
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @param {MockRoute[]} routes - Array of route configurations
 * @returns {Promise<void>}
 *
 * @example
 * // Mock multiple routes at once
 * await mockRoutes(page, [
 *   { url: '**' + '/api/users', status: 200, body: [] },
 *   { url: '**' + '/api/products', status: 200, body: [] }
 * ]);
 */
export async function mockRoutes(page: Page, routes: MockRoute[]): Promise<void> {
    for (const route of routes) {
        await mockRoute(page, route.url, {
            status: route.status,
            body: route.body,
            headers: route.headers,
        });
    }
}

/**
 * Block specific resource types (images, fonts, etc.)
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @param {Array<'image' | 'stylesheet' | 'font' | 'script' | 'media'>} resourceTypes - Types to block
 * @returns {Promise<void>}
 *
 * @example
 * await blockResources(page, ['image', 'font', 'stylesheet']);
 */
export async function blockResources(
    page: Page,
    resourceTypes: Array<'image' | 'stylesheet' | 'font' | 'script' | 'media'>
): Promise<void> {
    await page.route('**/*', async (route) => {
        const request = route.request();
        if (resourceTypes.includes(request.resourceType() as any)) {
            logger.debug(`Blocking resource: ${request.url()}`);
            await route.abort();
        } else {
            await route.continue();
        }
    });
}

/**
 * Intercept and modify a request before it's sent
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @param {string | RegExp} urlPattern - URL pattern to match
 * @param {Function} modifier - Function that returns modifications
 * @returns {Promise<void>}
 *
 * @example
 * // Intercept and modify request headers
 * await interceptRequest(page, '**' + '/api/**', (request) => ({
 *   headers: { ...request.headers(), 'Authorization': 'Bearer token' }
 * }));
 */
export async function interceptRequest(
    page: Page,
    urlPattern: string | RegExp,
    modifier: (request: Request) => { headers?: Record<string, string>; postData?: string }
): Promise<void> {
    await page.route(urlPattern, async (route) => {
        const request = route.request();
        const modifications = modifier(request);

        await route.continue({
            headers: modifications.headers,
            postData: modifications.postData,
        });
    });
}

/**
 * Wait for a specific network request
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @param {string | RegExp} urlPattern - URL pattern to match
 * @param {Object} [options] - Wait options
 * @param {number} [options.timeout] - Timeout in milliseconds
 * @returns {Promise<Request>} The matched request
 *
 * @example
 * const request = await waitForRequest(page, '**' + '/api/submit');
 */
export async function waitForRequest(
    page: Page,
    urlPattern: string | RegExp,
    options?: { timeout?: number }
): Promise<Request> {
    return await page.waitForRequest(urlPattern, options);
}

/**
 * Wait for a specific network response
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @param {string | RegExp} urlPattern - URL pattern to match
 * @param {Object} [options] - Wait options
 * @param {number} [options.timeout] - Timeout in milliseconds
 * @returns {Promise<Response>} The matched response
 *
 * @example
 * const response = await waitForResponse(page, '**' + '/api/data');
 * const data = await response.json();
 */
export async function waitForResponse(
    page: Page,
    urlPattern: string | RegExp,
    options?: { timeout?: number }
): Promise<Response> {
    return await page.waitForResponse(urlPattern, options);
}

/**
 * Wait for all network requests to complete
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @param {number} [timeout] - Timeout in milliseconds
 * @returns {Promise<void>}
 *
 * @example
 * await waitForNetworkIdle(page, 5000);
 */
export async function waitForNetworkIdle(page: Page, timeout?: number): Promise<void> {
    await page.waitForLoadState('networkidle', {timeout});
}

/**
 * Capture all network requests during an action
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @param {() => Promise<void>} action - Action to perform
 * @returns {Promise<Request[]>} Array of captured requests
 *
 * @example
 * const requests = await captureRequests(page, async () => {
 *   await page.click('#submit');
 * });
 */
export async function captureRequests(
    page: Page,
    action: () => Promise<void>
): Promise<Request[]> {
    const requests: Request[] = [];

    const handler = (request: Request) => {
        requests.push(request);
    };

    page.on('request', handler);
    await action();
    page.off('request', handler);

    return requests;
}

/**
 * Capture all network responses during an action
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @param {() => Promise<void>} action - Action to perform
 * @returns {Promise<Response[]>} Array of captured responses
 *
 * @example
 * const responses = await captureResponses(page, async () => {
 *   await page.click('#load-data');
 * });
 */
export async function captureResponses(
    page: Page,
    action: () => Promise<void>
): Promise<Response[]> {
    const responses: Response[] = [];

    const handler = (response: Response) => {
        responses.push(response);
    };

    page.on('response', handler);
    await action();
    page.off('response', handler);

    return responses;
}

/**
 * Simulate slow network by adding latency to all requests
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @param {number} [latencyMs=1000] - Latency in milliseconds
 * @returns {Promise<void>}
 *
 * @example
 * await simulateSlowNetwork(page, 2000); // 2 second delay
 */
export async function simulateSlowNetwork(
    page: Page,
    latencyMs: number = 1000
): Promise<void> {
    await page.route('**/*', async (route) => {
        await new Promise(resolve => setTimeout(resolve, latencyMs));
        await route.continue();
    });
}

/**
 * Simulate offline mode
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @returns {Promise<void>}
 *
 * @example
 * await goOffline(page);
 * // Test offline behavior
 * await goOnline(page);
 */
export async function goOffline(page: Page): Promise<void> {
    await page.context().setOffline(true);
    logger.info('Network set to offline');
}

/**
 * Simulate online mode (restore from offline)
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @returns {Promise<void>}
 *
 * @example
 * await goOnline(page);
 */
export async function goOnline(page: Page): Promise<void> {
    await page.context().setOffline(false);
    logger.info('Network set to online');
}

/**
 * Mock an API error response
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @param {string | RegExp} urlPattern - URL pattern to match
 * @param {number} [statusCode=500] - HTTP status code
 * @param {string} [errorMessage='Internal Server Error'] - Error message
 * @returns {Promise<void>}
 *
 * @example
 * await mockApiError(page, '**' + '/api/users', 404, 'User not found');
 */
export async function mockApiError(
    page: Page,
    urlPattern: string | RegExp,
    statusCode: number = 500,
    errorMessage: string = 'Internal Server Error'
): Promise<void> {
    await mockRoute(page, urlPattern, {
        status: statusCode,
        body: {error: errorMessage, status: statusCode},
    });
}

/**
 * Record network traffic to a HAR file
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @param {string} harPath - Path to save the HAR file
 * @param {() => Promise<void>} action - Action to perform while recording
 * @returns {Promise<void>}
 *
 * @example
 * await recordHar(page, 'network.har', async () => {
 *   await page.goto('/api-heavy-page');
 * });
 */
export async function recordHar(
    page: Page,
    harPath: string,
    action: () => Promise<void>
): Promise<void> {
    // Start HAR recording
    await page.routeFromHAR(harPath, {update: true});

    // Perform action
    await action();

    logger.info(`HAR recorded to: ${harPath}`);
}

/**
 * Replay network traffic from a HAR file
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @param {string} harPath - Path to the HAR file
 * @returns {Promise<void>}
 *
 * @example
 * await replayFromHar(page, 'network.har');
 */
export async function replayFromHar(
    page: Page,
    harPath: string
): Promise<void> {
    await page.routeFromHAR(harPath, {update: false});
    logger.info(`Replaying from HAR: ${harPath}`);
}

/**
 * Default export with all network helper functions
 * @type {Object}
 */
export default {
    mockRoute,
    mockRoutes,
    blockResources,
    interceptRequest,
    waitForRequest,
    waitForResponse,
    waitForNetworkIdle,
    captureRequests,
    captureResponses,
    simulateSlowNetwork,
    goOffline,
    goOnline,
    mockApiError,
    recordHar,
    replayFromHar,
};

