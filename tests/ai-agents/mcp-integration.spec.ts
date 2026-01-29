/**
 * MCP Integration Tests
 *
 * These tests demonstrate how the Playwright MCP server can be used
 * with AI agents for browser automation. The tests simulate the types
 * of operations that AI agents perform through MCP.
 *
 * MCP Tools demonstrated:
 * - browser_navigate: Navigate to URLs
 * - browser_snapshot: Capture accessibility snapshots
 * - browser_click: Click on elements
 * - browser_type: Type text into inputs
 * - browser_fill_form: Fill multiple form fields
 *
 * @see https://github.com/microsoft/playwright-mcp
 */

import {expect, test} from '@playwright/test';
import {HomePage} from '../../src/pages/HomePage';

test.describe('MCP-Style Browser Automation', () => {
    /**
     * Simulates: browser_navigate tool
     * AI agents use this to navigate to URLs
     */
    test('navigate to application', async ({page}) => {
        // MCP tool: browser_navigate
        await page.goto('https://demo.playwright.dev/todomvc');

        // Verify navigation succeeded
        await expect(page).toHaveURL(/todomvc/);
        await expect(page).toHaveTitle(/TodoMVC/);
    });

    /**
     * Simulates: browser_snapshot tool
     * AI agents use accessibility snapshots instead of screenshots
     */
    test('capture page snapshot for AI analysis', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');

        // MCP tool: browser_snapshot - using new ariaSnapshot API
        const snapshot = await page.locator('body').ariaSnapshot();

        expect(snapshot).not.toBeNull();
        expect(typeof snapshot).toBe('string');

        // The snapshot provides structured data for AI agents
        // This is more efficient than screenshot-based approaches
    });

    /**
     * Simulates: browser_click tool
     * AI agents click elements by reference from snapshots
     */
    test('click elements by accessibility reference', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');

        // Add a todo first
        await page.getByPlaceholder('What needs to be done?').fill('Click test');
        await page.getByPlaceholder('What needs to be done?').press('Enter');

        // MCP tool: browser_click with element reference
        // AI agents identify elements from the accessibility snapshot
        const checkbox = page.getByRole('checkbox').first();
        await checkbox.click();

        // Verify the click action
        await expect(checkbox).toBeChecked();
    });

    /**
     * Simulates: browser_type tool
     * AI agents type text into editable elements
     */
    test('type text into input fields', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');

        // MCP tool: browser_type
        const input = page.getByPlaceholder('What needs to be done?');
        await input.fill('AI typed this todo');
        await input.press('Enter');

        // Verify the text was entered
        await expect(page.getByText('AI typed this todo')).toBeVisible();
    });

    /**
     * Simulates: browser_fill_form tool
     * AI agents can fill multiple form fields at once
     */
    test('fill multiple todos in sequence', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');

        // MCP tool: browser_fill_form (simulated with multiple entries)
        const todos = ['Task 1', 'Task 2', 'Task 3'];
        const input = page.getByPlaceholder('What needs to be done?');

        for (const todo of todos) {
            await input.fill(todo);
            await input.press('Enter');
        }

        // Verify all todos were added
        await expect(page.getByText('3 items left')).toBeVisible();
    });
});

test.describe('MCP-Style Element Interaction', () => {
    /**
     * Simulates: browser_hover tool
     * AI agents hover to reveal hidden elements
     */
    test('hover to reveal delete button', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');

        // Add a todo
        await page.getByPlaceholder('What needs to be done?').fill('Hover test');
        await page.getByPlaceholder('What needs to be done?').press('Enter');

        // MCP tool: browser_hover
        const todoItem = page.locator('.todo-list li').first();
        await todoItem.hover();

        // The destroy button should now be visible
        const destroyButton = todoItem.locator('.destroy');
        await expect(destroyButton).toBeVisible();
    });

    /**
     * Simulates: browser_select_option tool
     * AI agents select options from dropdowns
     */
    test('filter todos using navigation links', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');

        // Add and complete a todo
        await page.getByPlaceholder('What needs to be done?').fill('Filter test');
        await page.getByPlaceholder('What needs to be done?').press('Enter');
        await page.getByRole('checkbox').first().click();

        // MCP tool: browser_click on filter links
        await page.getByRole('link', {name: 'Completed'}).click();

        // Verify filter is applied
        await expect(page).toHaveURL(/#\/completed/);
        await expect(page.getByText('Filter test')).toBeVisible();
    });

    /**
     * Simulates: browser_press_key tool
     * AI agents can press keyboard keys
     */
    test('use keyboard shortcuts', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');

        // Add a todo
        const input = page.getByPlaceholder('What needs to be done?');
        await input.fill('Keyboard test');

        // MCP tool: browser_press_key
        await input.press('Enter');

        // Verify the todo was added
        await expect(page.getByText('Keyboard test')).toBeVisible();
    });
});

test.describe('MCP Page Object Integration', () => {
    /**
     * Demonstrates using Page Objects with MCP-style automation
     * AI agents can leverage existing Page Objects for complex workflows
     */
    test('complete workflow using Page Object', async ({page}) => {
        const homePage = new HomePage(page);

        // Navigate using Page Object
        await homePage.navigate();

        // Add todos using Page Object methods
        await homePage.addTodo('POM Task 1');
        await homePage.addTodo('POM Task 2');

        // Complete a todo
        await homePage.completeTodo('POM Task 1');

        // Filter to completed
        await homePage.showCompleted();

        // Verify using Page Object - check that the completed todo is visible
        await homePage.assertTodoExists('POM Task 1');
        await homePage.assertTodoCompleted('POM Task 1');
    });
});

