/**
 * Navigation and Browser Tests
 * Tests for browser navigation, history, and URL handling
 * Demonstrates Playwright's navigation capabilities
 */

import {expect, test} from '@playwright/test';
import {HomePage} from '../../src/pages/HomePage';

test.describe('Navigation Tests @smoke', () => {
    let homePage: HomePage;

    test.beforeEach(async ({page}) => {
        homePage = new HomePage(page);
        await homePage.navigate();
    });

    test('should navigate to home page', async ({page}) => {
        await expect(page).toHaveURL(/todomvc/);
        await expect(page).toHaveTitle(/TodoMVC/);
    });

    test('should reload page and maintain state', async ({page}) => {
        await homePage.addTodo('Persistent todo');

        await page.reload();

        // TodoMVC uses localStorage, so todo should persist
        await homePage.assertTodoExists('Persistent todo');
    });

    test('should navigate using browser history', async ({page}) => {
        // Navigate to different filter views
        await homePage.addTodo('Test todo');
        await homePage.completeTodo('Test todo');

        await homePage.showCompleted();
        await expect(page).toHaveURL(/completed/);

        await homePage.showActive();
        await expect(page).toHaveURL(/active/);

        // Go back
        await page.goBack();
        await expect(page).toHaveURL(/completed/);

        // Go forward
        await page.goForward();
        await expect(page).toHaveURL(/active/);
    });

    test('should handle direct URL navigation', async ({page}) => {
        await homePage.addTodos(['Active todo', 'Completed todo']);
        await homePage.completeTodo('Completed todo');

        // Navigate directly to completed filter
        await page.goto('/#/completed');

        await homePage.assertTodoCount(1);
        await homePage.assertTodoExists('Completed todo');
    });

    test('should wait for network idle', async ({page}) => {
        await page.waitForLoadState('networkidle');

        // Page should be fully loaded
        await expect(homePage.newTodoInput).toBeVisible();
    });
});

test.describe('Keyboard Navigation @regression', () => {
    let homePage: HomePage;

    test.beforeEach(async ({page}) => {
        homePage = new HomePage(page);
        await homePage.navigate();
    });

    test('should focus input on page load', async () => {
        await homePage.assertInputFocused();
    });

    test('should add todo with Enter key', async ({page}) => {
        await page.keyboard.type('Keyboard todo');
        await page.keyboard.press('Enter');

        await homePage.assertTodoExists('Keyboard todo');
    });

    test('should cancel edit with Escape key', async ({page}) => {
        await homePage.addTodo('Original');

        // Start editing
        const todoItem = homePage.getTodoByText('Original');
        await todoItem.locator('label').dblclick();

        // Type new text
        const editInput = todoItem.locator('.edit');
        await editInput.fill('Modified');

        // Cancel with Escape
        await page.keyboard.press('Escape');

        // Should revert to original
        await homePage.assertTodoExists('Original');
    });

    test('should navigate with Tab key', async ({page}) => {
        await homePage.addTodo('Todo 1');

        // Tab through elements
        await page.keyboard.press('Tab');

        // Verify focus moved
        const focusedElement = page.locator(':focus');
        await expect(focusedElement).toBeVisible();
    });
});

test.describe('Multiple Tabs/Windows', () => {
    test('should open new tab', async ({page, context}) => {
        const homePage = new HomePage(page);
        await homePage.navigate();
        await homePage.addTodo('Tab test');

        // Open new tab
        const newPage = await context.newPage();
        const newHomePage = new HomePage(newPage);
        await newHomePage.navigate();

        // Both tabs should show the todo (localStorage shared)
        await newHomePage.assertTodoExists('Tab test');

        await newPage.close();
    });

    test('should handle popup windows', async ({page, context}) => {
        const homePage = new HomePage(page);
        await homePage.navigate();

        // Listen for popup (commented out as not used in this demo)
        // const popupPromise = context.waitForEvent('page');

        // Trigger popup (if applicable in your app)
        // await page.click('a[target="_blank"]');

        // For demo, we'll just verify the mechanism works
        const newPage = await context.newPage();
        await newPage.goto('https://demo.playwright.dev/todomvc');

        expect(context.pages().length).toBe(2);

        await newPage.close();
    });
});

test.describe('Page Events', () => {
    test('should handle dialog/alert', async ({page}) => {
        const homePage = new HomePage(page);
        await homePage.navigate();

        // Set up dialog handler
        page.on('dialog', async dialog => {
            expect(dialog.type()).toBe('alert');
            await dialog.accept();
        });

        // Trigger alert (if applicable)
        // await page.evaluate(() => alert('Test alert'));
    });

    test('should capture console messages', async ({page}) => {
        const messages: string[] = [];

        page.on('console', msg => {
            messages.push(msg.text());
        });

        const homePage = new HomePage(page);
        await homePage.navigate();

        // Console messages are captured
        // You can assert on specific messages if needed
    });

    test('should handle page errors', async ({page}) => {
        const errors: Error[] = [];

        page.on('pageerror', error => {
            errors.push(error);
        });

        const homePage = new HomePage(page);
        await homePage.navigate();

        // No errors should occur on normal navigation
        expect(errors.length).toBe(0);
    });
});

