/**
 * @fileoverview API Mock Server Utility
 * @description Provides mock server integration for API testing
 * @module utils/apiMockServer
 * @author Vicky
 * @version 1.0.0
 */

import {Page, Route} from '@playwright/test';

/**
 * Mock response definition
 */
export interface MockResponse {
    status: number;
    body: any;
    headers?: Record<string, string>;
    delay?: number;
}

/**
 * Mock route definition
 */
export interface MockRoute {
    method: string;
    path: string | RegExp;
    response: MockResponse | ((request: any) => MockResponse);
}

/**
 * API Mock Server utility
 */
export class ApiMockServer {
    private mockRoutes: MockRoute[] = [];
    private interceptedRequests: any[] = [];
    private isActive: boolean = false;

    /**
     * Register a mock route
     */
    registerRoute(route: MockRoute): void {
        this.mockRoutes.push(route);
    }

    /**
     * Register multiple mock routes
     */
    registerRoutes(routes: MockRoute[]): void {
        routes.forEach(route => this.registerRoute(route));
    }

    /**
     * Activate mock server on page
     */
    async activate(page: Page): Promise<void> {
        if (this.isActive) return;

        await page.route('**/*', async (route: Route) => {
            const request = route.request();
            const matchedRoute = this.findMatchingRoute(request.method(), request.url());

            if (matchedRoute) {
                this.interceptedRequests.push({
                    method: request.method(),
                    url: request.url(),
                    timestamp: new Date()
                });

                const mockResponse = typeof matchedRoute.response === 'function'
                    ? matchedRoute.response(request)
                    : matchedRoute.response;

                // Apply delay if specified
                if (mockResponse.delay) {
                    await new Promise(resolve => setTimeout(resolve, mockResponse.delay));
                }

                await route.abort('blockedbyclient');
                await route.fulfill({
                    status: mockResponse.status,
                    body: JSON.stringify(mockResponse.body),
                    headers: {
                        'Content-Type': 'application/json',
                        ...mockResponse.headers
                    }
                });
            } else {
                await route.continue();
            }
        });

        this.isActive = true;
    }

    /**
     * Deactivate mock server
     */
    async deactivate(page: Page): Promise<void> {
        if (!this.isActive) return;

        await page.unroute('**/*');
        this.isActive = false;
    }

    /**
     * Get intercepted requests
     */
    getInterceptedRequests(): any[] {
        return this.interceptedRequests;
    }

    /**
     * Get intercepted requests by method
     */
    getRequestsByMethod(method: string): any[] {
        return this.interceptedRequests.filter(req => req.method === method.toUpperCase());
    }

    /**
     * Get intercepted requests by path
     */
    getRequestsByPath(path: string): any[] {
        return this.interceptedRequests.filter(req => req.url.includes(path));
    }

    /**
     * Clear intercepted requests
     */
    clearInterceptedRequests(): void {
        this.interceptedRequests = [];
    }

    /**
     * Clear all mock routes
     */
    clearRoutes(): void {
        this.mockRoutes = [];
    }

    /**
     * Get all mock routes
     */
    getAllRoutes(): MockRoute[] {
        return this.mockRoutes;
    }

    /**
     * Get request count
     */
    getRequestCount(): number {
        return this.interceptedRequests.length;
    }

    /**
     * Get request count by method
     */
    getRequestCountByMethod(method: string): number {
        return this.getRequestsByMethod(method).length;
    }

    /**
     * Verify request was made
     */
    verifyRequestMade(method: string, path: string): boolean {
        return this.interceptedRequests.some(req =>
            req.method === method.toUpperCase() && req.url.includes(path)
        );
    }

    /**
     * Verify request count
     */
    verifyRequestCount(method: string, path: string, expectedCount: number): boolean {
        const count = this.interceptedRequests.filter(req =>
            req.method === method.toUpperCase() && req.url.includes(path)
        ).length;

        return count === expectedCount;
    }

    /**
     * Reset mock server
     */
    reset(): void {
        this.mockRoutes = [];
        this.interceptedRequests = [];
        this.isActive = false;
    }

    /**
     * Find matching route for request
     */
    private findMatchingRoute(method: string, url: string): MockRoute | undefined {
        return this.mockRoutes.find(route => {
            const methodMatches = route.method.toUpperCase() === method.toUpperCase();
            const pathMatches = typeof route.path === 'string'
                ? url.includes(route.path)
                : route.path.test(url);

            return methodMatches && pathMatches;
        });
    }
}

