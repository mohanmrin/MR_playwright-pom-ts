/**
 * Seed Test for Playwright Test Agents
 *
 * This seed test provides the foundation for AI-powered test generation.
 * It sets up the environment and demonstrates the testing patterns used in this framework.
 *
 * AI agents (planner, generator, healer) use this file to:
 * - Understand the application structure
 * - Learn the testing patterns and fixtures
 * - Generate consistent test code
 *
 * @see https://playwright.dev/docs/test-agents
 */

import {expect, test} from '@playwright/test';
import {HomePage} from '../../src/pages/HomePage';

/**
 * Seed test that initializes the TodoMVC application
 * This test is used by AI agents to bootstrap their exploration
 */
test('seed', async ({page}) => {
    // Initialize the HomePage using the Page Object Model
    const homePage = new HomePage(page);

    // Navigate to the TodoMVC application
    await homePage.navigate();

    // Verify the application is loaded correctly
    await expect(page).toHaveTitle(/TodoMVC/);

    // Verify the main input field is visible
    const todoInput = page.getByPlaceholder('What needs to be done?');
    await expect(todoInput).toBeVisible();

    // The page is now ready for AI agent exploration and test generation
});

/**
 * Example test demonstrating the Page Object Model pattern
 * AI agents can use this as a reference for generating similar tests
 */
test('example: add a todo item', async ({page}) => {
    const homePage = new HomePage(page);

    // Navigate to the application
    await homePage.navigate();

    // Add a new todo item using the Page Object
    await homePage.addTodo('Learn Playwright Test Agents');

    // Verify the todo was added
    const todoCount = await homePage.getTodoCount();
    expect(todoCount).toBe(1);

    // Verify the todo text is visible
    await expect(page.getByText('Learn Playwright Test Agents')).toBeVisible();
});

/**
 * Example test demonstrating todo completion
 */
test('example: complete a todo item', async ({page}) => {
    const homePage = new HomePage(page);

    await homePage.navigate();

    // Add a todo
    await homePage.addTodo('Complete this task');

    // Complete the todo
    await homePage.completeTodo('Complete this task');

    // Verify the todo is marked as completed
    await homePage.assertTodoCompleted('Complete this task');
});

/**
 * Example test demonstrating filtering
 */
test('example: filter todos', async ({page}) => {
    const homePage = new HomePage(page);

    await homePage.navigate();

    // Add multiple todos
    await homePage.addTodo('Active task');
    await homePage.addTodo('Completed task');

    // Complete one todo
    await homePage.completeTodo('Completed task');

    // Filter to show only active todos
    await homePage.showActive();

    // Verify only active todo is visible
    await expect(page.getByText('Active task')).toBeVisible();
    await expect(page.getByText('Completed task')).not.toBeVisible();

    // Filter to show only completed todos
    await homePage.showCompleted();

    // Verify only completed todo is visible
    await expect(page.getByText('Completed task')).toBeVisible();
    await expect(page.getByText('Active task')).not.toBeVisible();
});

