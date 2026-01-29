/**
 * Mobile Device Emulation Tests
 * Demonstrates Playwright's mobile testing capabilities
 * Tests responsive design and touch interactions
 *
 * Note: Device emulation is configured in playwright.config.ts projects
 * This file uses viewport settings for responsive testing
 */

import {expect, test} from '@playwright/test';
import {HomePage} from '../../src/pages/HomePage';

// Device viewport configurations
const iPhoneViewport = {width: 390, height: 844};  // iPhone 12
const pixelViewport = {width: 393, height: 851};   // Pixel 5
const iPadViewport = {width: 820, height: 1180};   // iPad Pro 11

test.describe('Mobile Responsive Tests @mobile', () => {
    test.describe('iPhone Viewport Tests', () => {
        test.beforeEach(async ({page}) => {
            await page.setViewportSize(iPhoneViewport);
        });

        test('should display correctly on iPhone viewport', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();

            // Verify mobile viewport
            const viewport = page.viewportSize();
            expect(viewport?.width).toBe(iPhoneViewport.width);
            expect(viewport?.height).toBe(iPhoneViewport.height);

            // Verify input is visible
            await expect(homePage.newTodoInput).toBeVisible();
        });

        test('should add todo on mobile viewport', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();

            await homePage.addTodo('Mobile todo');
            await homePage.assertTodoExists('Mobile todo');
        });

        test('should handle touch interactions', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();
            await homePage.addTodo('Touch todo');

            // Click to complete (simulates tap)
            const checkbox = homePage.getTodoByText('Touch todo').locator('.toggle');
            await checkbox.click();

            await homePage.assertTodoCompleted('Touch todo');
        });

        test('should delete todo on mobile', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();
            await homePage.addTodo('Delete todo');

            const todoItem = homePage.getTodoByText('Delete todo');
            await todoItem.hover();
            await todoItem.locator('.destroy').click();

            await homePage.assertTodoNotExists('Delete todo');
        });
    });

    test.describe('Android Viewport Tests', () => {
        test.beforeEach(async ({page}) => {
            await page.setViewportSize(pixelViewport);
        });

        test('should display correctly on Android viewport', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();

            const viewport = page.viewportSize();
            expect(viewport?.width).toBe(pixelViewport.width);
            expect(viewport?.height).toBe(pixelViewport.height);
        });

        test('should add todo on Android viewport', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();

            await homePage.addTodo('Android todo');
            await homePage.assertTodoExists('Android todo');
        });

        test('should handle input on mobile', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();

            await homePage.newTodoInput.focus();
            await expect(homePage.newTodoInput).toBeFocused();

            await homePage.newTodoInput.fill('Keyboard todo');
            await page.keyboard.press('Enter');

            await homePage.assertTodoExists('Keyboard todo');
        });
    });

    test.describe('Tablet Viewport Tests', () => {
        test.beforeEach(async ({page}) => {
            await page.setViewportSize(iPadViewport);
        });

        test('should display correctly on tablet viewport', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();

            const viewport = page.viewportSize();
            expect(viewport?.width).toBe(iPadViewport.width);
            expect(viewport?.height).toBe(iPadViewport.height);
        });

        test('should handle tablet layout', async ({page}) => {
            const homePage = new HomePage(page);
            await homePage.navigate();
            await homePage.addTodos(['Tablet todo 1', 'Tablet todo 2', 'Tablet todo 3']);

            await homePage.assertTodoCount(3);
        });
    });
});

test.describe('Orientation Tests @mobile', () => {
    test('should handle portrait orientation', async ({page}) => {
        await page.setViewportSize({width: 375, height: 812});

        const homePage = new HomePage(page);
        await homePage.navigate();
        await homePage.addTodo('Portrait todo');

        await homePage.assertTodoExists('Portrait todo');
    });

    test('should handle landscape orientation', async ({page}) => {
        await page.setViewportSize({width: 812, height: 375});

        const homePage = new HomePage(page);
        await homePage.navigate();
        await homePage.addTodo('Landscape todo');

        await homePage.assertTodoExists('Landscape todo');
    });

    test('should handle orientation change', async ({page}) => {
        const homePage = new HomePage(page);
        await homePage.navigate();
        await homePage.addTodo('Orientation todo');

        // Start in portrait
        await page.setViewportSize({width: 375, height: 812});
        await homePage.assertTodoExists('Orientation todo');

        // Switch to landscape
        await page.setViewportSize({width: 812, height: 375});
        await homePage.assertTodoExists('Orientation todo');
    });
});

test.describe('Mobile Features @mobile', () => {
    test('should handle reduced motion preference', async ({page}) => {
        await page.setViewportSize(iPhoneViewport);
        await page.emulateMedia({reducedMotion: 'reduce'});

        const homePage = new HomePage(page);
        await homePage.navigate();
        await homePage.addTodo('Reduced motion todo');

        await homePage.assertTodoExists('Reduced motion todo');
    });

    test('should handle dark mode on mobile', async ({page}) => {
        await page.setViewportSize(iPhoneViewport);
        await page.emulateMedia({colorScheme: 'dark'});

        const homePage = new HomePage(page);
        await homePage.navigate();
        await homePage.addTodo('Dark mode todo');

        await homePage.assertTodoExists('Dark mode todo');
    });

    test('should handle offline mode', async ({page, context}) => {
        await page.setViewportSize(iPhoneViewport);
        const homePage = new HomePage(page);
        await homePage.navigate();
        await homePage.addTodo('Offline todo');

        // Go offline
        await context.setOffline(true);

        // Todo should still be visible (localStorage)
        await homePage.assertTodoExists('Offline todo');

        // Go back online
        await context.setOffline(false);
    });

    test('should handle double click for edit', async ({page}) => {
        await page.setViewportSize(iPhoneViewport);
        const homePage = new HomePage(page);
        await homePage.navigate();
        await homePage.addTodo('Edit todo');

        const label = homePage.getTodoByText('Edit todo').locator('label');
        await label.dblclick();

        const editInput = homePage.getTodoByText('Edit todo').locator('.edit');
        await expect(editInput).toBeVisible();
    });
});

