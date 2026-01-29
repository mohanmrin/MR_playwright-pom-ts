/**
 * Example: Custom Assertions
 * Demonstrates domain-specific assertion methods
 */

import {test} from '@playwright/test';
import {CustomAssertions} from '../../src/utils/customAssertions';

test.describe('Custom Assertions Examples', () => {
    test('should assert element count', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        // Add multiple todos
        const input = page.locator('.new-todo');
        for (let i = 1; i <= 3; i++) {
            await input.fill(`Todo ${i}`);
            await input.press('Enter');
        }

        // Assert element count
        const todoItems = page.locator('.todo-list li');
        await CustomAssertions.assertElementCount(todoItems, 3, 'Should have 3 todos');
    });

    test('should assert all elements are visible', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        // Add todos
        const input = page.locator('.new-todo');
        for (let i = 1; i <= 2; i++) {
            await input.fill(`Todo ${i}`);
            await input.press('Enter');
        }

        // Assert all are visible
        const todoItems = page.locator('.todo-list li');
        await CustomAssertions.assertAllVisible(todoItems);
    });

    test('should assert none are empty', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        // Add todos
        const input = page.locator('.new-todo');
        await input.fill('Test Todo');
        await input.press('Enter');

        // Assert no empty text
        const todoLabels = page.locator('.todo-list li label');
        await CustomAssertions.assertNoneEmpty(todoLabels);
    });

    test('should assert attribute values', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        const input = page.locator('.new-todo');

        // Assert placeholder attribute
        await CustomAssertions.assertAttributeValue(
            input,
            'placeholder',
            'What needs to be done?'
        );
    });

    test('should assert CSS classes', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        // Add a todo
        const input = page.locator('.new-todo');
        await input.fill('Test Todo');
        await input.press('Enter');

        // Complete the todo
        const checkbox = page.locator('.todo-list li input[type="checkbox"]').first();
        await checkbox.check();

        // Assert class is added
        const todoItem = page.locator('.todo-list li').first();
        await CustomAssertions.assertHasClass(todoItem, 'completed');
    });

    test('should assert element is enabled/disabled', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        const input = page.locator('.new-todo');

        // Assert input is enabled
        await CustomAssertions.assertEnabled(input);
    });

    test('should assert checkbox states', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        // Add a todo
        const input = page.locator('.new-todo');
        await input.fill('Test Todo');
        await input.press('Enter');

        const checkbox = page.locator('.todo-list li input[type="checkbox"]').first();

        // Assert not checked initially
        await CustomAssertions.assertNotChecked(checkbox);

        // Check it
        await checkbox.check();

        // Assert checked
        await CustomAssertions.assertChecked(checkbox);
    });

    test('should assert text contains all strings', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        const header = page.locator('h1');

        // Assert contains all expected strings
        await CustomAssertions.assertContainsAll(header, ['todos']);
    });

    test('should assert element count comparisons', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        // Add todos
        const input = page.locator('.new-todo');
        for (let i = 1; i <= 3; i++) {
            await input.fill(`Todo ${i}`);
            await input.press('Enter');
        }

        const todoItems = page.locator('.todo-list li');

        // Assert greater than
        await CustomAssertions.assertElementCountGreaterThan(todoItems, 2);

        // Assert less than
        await CustomAssertions.assertElementCountLessThan(todoItems, 5);
    });

    test('should assert text in order', async ({page}) => {
        await page.goto('http://todomvc.com/examples/react/');

        // Add todos in specific order
        const input = page.locator('.new-todo');
        const todos = ['First', 'Second', 'Third'];

        for (const todo of todos) {
            await input.fill(todo);
            await input.press('Enter');
        }

        // Assert order
        const todoLabels = page.locator('.todo-list li label');
        await CustomAssertions.assertTextInOrder(todoLabels, todos);
    });
});

