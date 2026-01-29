/**
 * Network Interception Tests
 * Demonstrates Playwright's network mocking and interception capabilities
 * Tests API mocking, request/response modification, and network conditions
 */

import {expect, test} from '@playwright/test';
import {HomePage} from '../../src/pages/HomePage';
import * as networkHelper from '../../src/utils/networkHelper';

test.describe('Network Interception Tests @network', () => {
    test.describe('Request Mocking', () => {
        test('should mock API response', async ({page}) => {
            // Mock a hypothetical API endpoint
            await networkHelper.mockRoute(page, '**/api/todos', {
                status: 200,
                body: [
                    {id: 1, title: 'Mocked Todo 1', completed: false},
                    {id: 2, title: 'Mocked Todo 2', completed: true},
                ],
            });

            const homePage = new HomePage(page);
            await homePage.navigate();

            // The app uses localStorage, but this demonstrates the mocking capability
            await expect(page).toHaveURL(/todomvc/);
        });

        test('should mock error response', async ({page}) => {
            await networkHelper.mockApiError(page, '**/api/todos', 500, 'Server Error');

            const homePage = new HomePage(page);
            await homePage.navigate();

            // App should handle error gracefully
            await expect(page).toHaveURL(/todomvc/);
        });

        test('should mock multiple routes', async ({page}) => {
            await networkHelper.mockRoutes(page, [
                {url: '**/api/todos', status: 200, body: []},
                {url: '**/api/users', status: 200, body: {id: 1, name: 'Test User'}},
            ]);

            const homePage = new HomePage(page);
            await homePage.navigate();

            await expect(homePage.newTodoInput).toBeVisible();
        });
    });

    test.describe('Request Interception', () => {
        test('should intercept and modify request headers', async ({page}) => {
            await networkHelper.interceptRequest(page, '**/*', (request) => ({
                headers: {
                    ...request.headers(),
                    'X-Custom-Header': 'test-value',
                },
            }));

            const homePage = new HomePage(page);
            await homePage.navigate();

            await expect(page).toHaveURL(/todomvc/);
        });

        test('should capture network requests', async ({page}) => {
            const homePage = new HomePage(page);

            const requests = await networkHelper.captureRequests(page, async () => {
                await homePage.navigate();
            });

            expect(requests.length).toBeGreaterThan(0);
            expect(requests.some(r => r.url().includes('todomvc'))).toBe(true);
        });

        test('should capture network responses', async ({page}) => {
            const homePage = new HomePage(page);

            const responses = await networkHelper.captureResponses(page, async () => {
                await homePage.navigate();
            });

            expect(responses.length).toBeGreaterThan(0);
            expect(responses.some(r => r.status() === 200)).toBe(true);
        });
    });

    test.describe('Resource Blocking', () => {
        test('should block images', async ({page}) => {
            await networkHelper.blockResources(page, ['image']);

            const homePage = new HomePage(page);
            await homePage.navigate();

            // Page should load without images
            await expect(homePage.newTodoInput).toBeVisible();
        });

        test('should block stylesheets', async ({page}) => {
            await networkHelper.blockResources(page, ['stylesheet']);

            const homePage = new HomePage(page);
            await homePage.navigate();

            // Page should load without styles
            await expect(homePage.newTodoInput).toBeVisible();
        });

        test('should block multiple resource types', async ({page}) => {
            await networkHelper.blockResources(page, ['image', 'font', 'media']);

            const homePage = new HomePage(page);
            await homePage.navigate();

            await expect(homePage.newTodoInput).toBeVisible();
        });
    });

    test.describe('Network Conditions', () => {
        test('should simulate slow network', async ({page}) => {
            await networkHelper.simulateSlowNetwork(page, 500);

            const startTime = Date.now();
            const homePage = new HomePage(page);
            await homePage.navigate();
            const endTime = Date.now();

            // Should take longer due to simulated latency
            expect(endTime - startTime).toBeGreaterThan(500);
        });

        test('should simulate offline mode', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();
            await homePage.addTodo('Offline test');

            // Go offline
            await networkHelper.goOffline(page);

            // Todo should still be visible (localStorage)
            await homePage.assertTodoExists('Offline test');

            // Go back online
            await networkHelper.goOnline(page);
        });

        test('should handle network timeout', async ({page}) => {
            // Set a very short timeout
            page.setDefaultTimeout(1000);

            await page.route('**/slow-endpoint', async (route) => {
                // Delay response beyond timeout
                await new Promise(resolve => setTimeout(resolve, 2000));
                await route.fulfill({status: 200, body: 'OK'});
            });

            // Reset timeout for other operations
            page.setDefaultTimeout(30000);

            const homePage = new HomePage(page);
            await homePage.navigate();
            await expect(homePage.newTodoInput).toBeVisible();
        });
    });

    test.describe('Wait for Network', () => {
        test('should wait for specific request', async ({page}) => {
            const homePage = new HomePage(page);

            // Start waiting before navigation
            const requestPromise = networkHelper.waitForRequest(page, /todomvc/);

            await homePage.navigate();

            const request = await requestPromise;
            expect(request.url()).toContain('todomvc');
        });

        test('should wait for specific response', async ({page}) => {
            const homePage = new HomePage(page);

            const responsePromise = networkHelper.waitForResponse(page, /todomvc/);

            await homePage.navigate();

            const response = await responsePromise;
            expect(response.status()).toBe(200);
        });

        test('should wait for network idle', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();

            await networkHelper.waitForNetworkIdle(page);

            // All network requests should be complete
            await expect(homePage.newTodoInput).toBeVisible();
        });
    });

    test.describe('HAR Recording', () => {
        test.skip('should record HAR file', async ({page}) => {
            // This test demonstrates HAR recording capability
            // Skipped by default as it creates files

            const homePage = new HomePage(page);

            await networkHelper.recordHar(page, 'test-results/recording.har', async () => {
                await homePage.navigate();
                await homePage.addTodo('HAR test');
            });
        });
    });
});

