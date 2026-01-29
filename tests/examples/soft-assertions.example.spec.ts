/**
 * Example: Soft Assertions
 * Demonstrates how to use soft assertions to collect multiple failures
 */

import {test} from '@playwright/test';
import {SoftAssertions} from '../../src/utils/softAssertions';

test.describe('Soft Assertions Examples', () => {
    test('should collect multiple assertion failures', async ({page}) => {
        const soft = new SoftAssertions();

        // Navigate to the app
        await page.goto('http://todomvc.com/examples/react/');

        // Collect multiple assertions
        soft.assertEquals(1, 1, 'First assertion should pass');
        soft.assertEquals(2, 3, 'Second assertion should fail');
        soft.assertEquals('hello', 'hello', 'Third assertion should pass');
        soft.assertEquals('world', 'universe', 'Fourth assertion should fail');

        // Check if there are errors
        if (soft.hasErrors()) {
            console.log('Errors found:');
            console.log(soft.getReport());
        }

        // Throw all errors at once
        soft.throwIfErrors();
    });

    test('should validate multiple conditions', async ({page}) => {
        const soft = new SoftAssertions();

        await page.goto('http://todomvc.com/examples/react/');

        // Add a todo
        const input = page.locator('.new-todo');
        await input.fill('Test Todo');
        await input.press('Enter');

        // Collect multiple assertions
        soft.assert(await input.isVisible(), 'Input should be visible');
        soft.assert(await page.locator('.todo-list').isVisible(), 'Todo list should be visible');
        soft.assertContains('Test Todo', 'Test', 'Todo text should contain "Test"');

        // Get error count
        console.log(`Total errors: ${soft.getErrorCount()}`);

        soft.throwIfErrors();
    });

    test('should clear errors and reuse soft assertions', async () => {
        const soft = new SoftAssertions();

        // First batch of assertions
        soft.assertEquals(1, 1, 'First batch - assertion 1');
        soft.assertEquals(2, 2, 'First batch - assertion 2');

        if (!soft.hasErrors()) {
            console.log('First batch passed');
        }

        // Clear and reuse
        soft.clear();

        // Second batch of assertions
        soft.assertEquals(3, 4, 'Second batch - assertion 1');
        soft.assertEquals(5, 5, 'Second batch - assertion 2');

        if (soft.hasErrors()) {
            console.log('Second batch has errors:');
            soft.getErrors().forEach((error, index) => {
                console.log(`  ${index + 1}. ${error}`);
            });
        }
    });

    test('should validate string patterns', async () => {
        const soft = new SoftAssertions();

        const testString = 'Hello World 123';

        soft.assertContains(testString, 'Hello', 'Should contain "Hello"');
        soft.assertContains(testString, 'World', 'Should contain "World"');
        soft.assertMatches(testString, /\d+/, 'Should contain numbers');
        soft.assertMatches(testString, /^Hello/, 'Should start with "Hello"');

        soft.throwIfErrors();
    });

    test('should validate boolean conditions', async () => {
        const soft = new SoftAssertions();

        const isValid = true;
        const isEmpty = false;

        soft.assertTrue(isValid, 'isValid should be true');
        soft.assertFalse(isEmpty, 'isEmpty should be false');
        soft.assertTrue(1 === 1, 'Math should work');

        soft.throwIfErrors();
    });
});

