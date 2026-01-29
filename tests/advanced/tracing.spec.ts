/**
 * Tracing and Debugging Tests
 * Demonstrates Playwright's tracing, video recording, and debugging capabilities
 * Tests trace recording, screenshots, and video capture
 */

import {expect, test} from '@playwright/test';
import {HomePage} from '../../src/pages/HomePage';
import path from 'path';
import fs from 'fs';

test.describe('Tracing and Debugging @debug', () => {
    test.describe('Trace Recording', () => {
        test('should record trace for debugging', async ({page, context}) => {
            // Start tracing
            await context.tracing.start({
                screenshots: true,
                snapshots: true,
                sources: true,
            });

            const homePage = new HomePage(page);
            await homePage.navigate();
            await homePage.addTodo('Trace test todo');
            await homePage.completeTodo('Trace test todo');
            await homePage.deleteTodo('Trace test todo');

            // Stop tracing and save
            const tracePath = path.join('test-results', 'traces', 'trace-test.zip');
            const traceDir = path.dirname(tracePath);
            if (!fs.existsSync(traceDir)) {
                fs.mkdirSync(traceDir, {recursive: true});
            }

            await context.tracing.stop({path: tracePath});

            // Verify trace file was created
            expect(fs.existsSync(tracePath)).toBe(true);
        });

        test('should capture trace on failure', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();
            await homePage.addTodo('Failure trace test');

            // This test passes, but trace would be captured on failure
            // based on playwright.config.ts settings
            await homePage.assertTodoExists('Failure trace test');
        });
    });

    test.describe('Screenshot Capture', () => {
        test('should capture screenshot manually', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();
            await homePage.addTodos(['Todo 1', 'Todo 2', 'Todo 3']);

            // Capture full page screenshot
            const screenshotPath = path.join('test-results', 'screenshots', 'manual-screenshot.png');
            const screenshotDir = path.dirname(screenshotPath);
            if (!fs.existsSync(screenshotDir)) {
                fs.mkdirSync(screenshotDir, {recursive: true});
            }

            await page.screenshot({
                path: screenshotPath,
                fullPage: true,
            });

            expect(fs.existsSync(screenshotPath)).toBe(true);
        });

        test('should capture element screenshot', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();
            await homePage.addTodo('Element screenshot');

            const todoItem = homePage.getTodoByText('Element screenshot');
            const screenshotPath = path.join('test-results', 'screenshots', 'element-screenshot.png');
            const screenshotDir = path.dirname(screenshotPath);
            if (!fs.existsSync(screenshotDir)) {
                fs.mkdirSync(screenshotDir, {recursive: true});
            }

            await todoItem.screenshot({path: screenshotPath});

            expect(fs.existsSync(screenshotPath)).toBe(true);
        });

        test('should capture screenshot with options', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();
            await homePage.addTodos(['Todo 1', 'Todo 2']);

            const screenshotPath = path.join('test-results', 'screenshots', 'options-screenshot.png');
            const screenshotDir = path.dirname(screenshotPath);
            if (!fs.existsSync(screenshotDir)) {
                fs.mkdirSync(screenshotDir, {recursive: true});
            }

            await page.screenshot({
                path: screenshotPath,
                fullPage: false,
                clip: {x: 0, y: 0, width: 800, height: 600},
                type: 'png',
            });

            expect(fs.existsSync(screenshotPath)).toBe(true);
        });
    });

    test.describe('Video Recording', () => {
        // Video recording is configured in playwright.config.ts
        // These tests demonstrate the capability

        test('should record video on failure', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();
            await homePage.addTodo('Video test');

            // Video is recorded based on config settings
            await homePage.assertTodoExists('Video test');
        });

        test('should capture video of user flow', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();

            // Perform a complete user flow
            await homePage.addTodo('Step 1: Add todo');
            await homePage.addTodo('Step 2: Add another');
            await homePage.completeTodo('Step 1: Add todo');
            await homePage.showCompleted();
            await homePage.showAll();
            await homePage.deleteTodo('Step 2: Add another');

            // Video captures the entire flow
            await homePage.assertTodoCount(1);
        });
    });

    test.describe('Console and Error Logging', () => {
        test('should capture console messages', async ({page}) => {
            const consoleMessages: string[] = [];

            page.on('console', msg => {
                consoleMessages.push(`${msg.type()}: ${msg.text()}`);
            });

            const homePage = new HomePage(page);
            await homePage.navigate();
            await homePage.addTodo('Console test');

            // Console messages are captured for debugging
            // In a real app, you might assert on specific messages
        });

        test('should capture page errors', async ({page}) => {
            const pageErrors: Error[] = [];

            page.on('pageerror', error => {
                pageErrors.push(error);
            });

            const homePage = new HomePage(page);
            await homePage.navigate();

            // No errors should occur on normal navigation
            expect(pageErrors.length).toBe(0);
        });

        test('should capture request failures', async ({page}) => {
            const failedRequests: string[] = [];

            page.on('requestfailed', request => {
                failedRequests.push(`${request.url()}: ${request.failure()?.errorText}`);
            });

            const homePage = new HomePage(page);
            await homePage.navigate();

            // No request failures on normal navigation
            expect(failedRequests.length).toBe(0);
        });
    });

    test.describe('Debug Mode', () => {
        test('should pause for debugging', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();
            await homePage.addTodo('Debug pause test');

            // Uncomment to pause execution for debugging
            // await page.pause();

            await homePage.assertTodoExists('Debug pause test');
        });

        test('should evaluate JavaScript in page context', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();
            await homePage.addTodo('Evaluate test');

            // Evaluate JavaScript in page context
            const todoCount = await page.evaluate(() => {
                return document.querySelectorAll('.todo-list li').length;
            });

            expect(todoCount).toBe(1);
        });

        test('should expose function to page', async ({page}) => {
            // Expose a function to the page
            await page.exposeFunction('testHelper', (msg: string) => {
                return `Received: ${msg}`;
            });

            const homePage = new HomePage(page);
            await homePage.navigate();

            // Call exposed function from page context
            const result = await page.evaluate(async () => {
                return await (window as any).testHelper('Hello from page');
            });

            expect(result).toBe('Received: Hello from page');
        });
    });

    test.describe('Performance Metrics', () => {
        test('should capture performance metrics', async ({page}) => {
            const homePage = new HomePage(page);

            // Start performance measurement
            const startTime = Date.now();

            await homePage.navigate();
            await homePage.addTodos(['Perf 1', 'Perf 2', 'Perf 3']);

            const endTime = Date.now();
            const duration = endTime - startTime;

            // Log performance
            console.log(`Test duration: ${duration}ms`);

            // Get page metrics
            const metrics = await page.evaluate(() => {
                const timing = performance.timing;
                return {
                    loadTime: timing.loadEventEnd - timing.navigationStart,
                    domContentLoaded: timing.domContentLoadedEventEnd - timing.navigationStart,
                };
            });

            console.log('Page metrics:', metrics);
        });
    });
});

