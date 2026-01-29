/**
 * Accessibility Tests
 * Demonstrates accessibility testing with Playwright
 * Tests WCAG compliance and keyboard navigation
 */

import {expect, test} from '@playwright/test';
import {HomePage} from '../../src/pages/HomePage';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility Tests @a11y', () => {
    let homePage: HomePage;

    test.beforeEach(async ({page}) => {
        homePage = new HomePage(page);
        await homePage.navigate();
    });

    test.describe('Axe Accessibility Scans', () => {
        test('should have no accessibility violations on empty page', async ({page}) => {
            const accessibilityScanResults = await new AxeBuilder({page}).analyze();

            expect(accessibilityScanResults.violations).toEqual([]);
        });

        test('should have no accessibility violations with todos', async ({page}) => {
            await homePage.addTodos(['Todo 1', 'Todo 2', 'Todo 3']);

            const accessibilityScanResults = await new AxeBuilder({page}).analyze();

            expect(accessibilityScanResults.violations).toEqual([]);
        });

        test('should have no critical accessibility violations', async ({page}) => {
            await homePage.addTodos(['Todo 1', 'Todo 2']);
            await homePage.completeTodo('Todo 1');

            const accessibilityScanResults = await new AxeBuilder({page})
                .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
                .analyze();

            const criticalViolations = accessibilityScanResults.violations.filter(
                v => v.impact === 'critical' || v.impact === 'serious'
            );

            expect(criticalViolations).toEqual([]);
        });

        test('should pass specific accessibility rules', async ({page}) => {
            await homePage.addTodo('Accessible todo');

            const accessibilityScanResults = await new AxeBuilder({page})
                .include('.todoapp')
                .analyze();

            expect(accessibilityScanResults.violations).toEqual([]);
        });

        test('should exclude known issues from scan', async ({page}) => {
            await homePage.addTodo('Test todo');

            const accessibilityScanResults = await new AxeBuilder({page})
                .exclude('.known-issue-element')
                .analyze();

            expect(accessibilityScanResults.violations).toEqual([]);
        });
    });

    test.describe('Keyboard Navigation', () => {
        test('should focus input on page load', async () => {
            await expect(homePage.newTodoInput).toBeFocused();
        });

        test('should navigate through todos with Tab', async ({page}) => {
            await homePage.addTodos(['Todo 1', 'Todo 2']);

            // Tab through elements
            await page.keyboard.press('Tab');
            await page.keyboard.press('Tab');

            // Verify focus is on a todo element
            const focusedElement = page.locator(':focus');
            await expect(focusedElement).toBeVisible();
        });

        test('should toggle todo with Space key', async ({page}) => {
            await homePage.addTodo('Keyboard toggle');

            // Focus on the checkbox
            const checkbox = homePage.getTodoByText('Keyboard toggle').locator('.toggle');
            await checkbox.focus();

            // Toggle with Space
            await page.keyboard.press('Space');

            await homePage.assertTodoCompleted('Keyboard toggle');
        });

        test('should submit todo with Enter key', async ({page}) => {
            await homePage.newTodoInput.fill('Enter key todo');
            await page.keyboard.press('Enter');

            await homePage.assertTodoExists('Enter key todo');
        });

        test('should cancel edit with Escape key', async ({page}) => {
            await homePage.addTodo('Original text');

            // Double-click to edit
            const label = homePage.getTodoByText('Original text').locator('label');
            await label.dblclick();

            // Type new text
            await page.keyboard.type('Modified text');

            // Cancel with Escape
            await page.keyboard.press('Escape');

            // Should revert to original
            await homePage.assertTodoExists('Original text');
        });
    });

    test.describe('ARIA Attributes', () => {
        test('should have proper ARIA labels', async ({page}) => {
            await homePage.addTodo('ARIA test');

            // Check for ARIA attributes
            const toggleAll = page.getByLabel('Mark all as complete');
            await expect(toggleAll).toBeVisible();

            // Check todo checkbox has proper label
            const todoCheckbox = homePage.getTodoByText('ARIA test').locator('.toggle');
            await expect(todoCheckbox).toHaveAttribute('type', 'checkbox');
        });

        test('should have proper heading structure', async ({page}) => {
            // Check for h1 heading
            const heading = page.locator('h1');
            await expect(heading).toBeVisible();
            await expect(heading).toHaveText('todos');
        });

        test('should have proper list structure', async ({page}) => {
            await homePage.addTodos(['Item 1', 'Item 2']);

            // Check for proper list structure
            const list = page.locator('.todo-list');
            await expect(list).toBeVisible();

            const listItems = list.locator('li');
            await expect(listItems).toHaveCount(2);
        });

        test('should have proper link roles for filters', async ({page}) => {
            await homePage.addTodo('Filter test');

            // Check filter links
            const allLink = page.getByRole('link', {name: 'All'});
            const activeLink = page.getByRole('link', {name: 'Active'});
            const completedLink = page.getByRole('link', {name: 'Completed'});

            await expect(allLink).toBeVisible();
            await expect(activeLink).toBeVisible();
            await expect(completedLink).toBeVisible();
        });
    });

    test.describe('Color Contrast', () => {
        test('should have sufficient color contrast', async ({page}) => {
            await homePage.addTodo('Contrast test');

            // Run axe with color contrast rules
            const accessibilityScanResults = await new AxeBuilder({page})
                .withRules(['color-contrast'])
                .analyze();

            expect(accessibilityScanResults.violations).toEqual([]);
        });
    });

    test.describe('Screen Reader Compatibility', () => {
        test('should have descriptive button text', async ({page}) => {
            await homePage.addTodo('Button test');
            await homePage.completeTodo('Button test');

            // Check clear completed button
            const clearButton = page.getByRole('button', {name: 'Clear completed'});
            await expect(clearButton).toBeVisible();
        });

        test('should announce todo count', async ({page}) => {
            await homePage.addTodos(['Todo 1', 'Todo 2', 'Todo 3']);

            // Check count is announced
            const count = page.locator('.todo-count');
            await expect(count).toContainText('3 items left');
        });
    });

    test.describe('Focus Management', () => {
        test('should maintain focus after adding todo', async () => {
            await homePage.addTodo('Focus test');

            // Focus should return to input
            await expect(homePage.newTodoInput).toBeFocused();
        });

        test('should have visible focus indicators', async ({page}) => {
            await homePage.addTodo('Focus indicator test');

            // Tab to todo
            await page.keyboard.press('Tab');

            // Check focus is visible (element should have focus styles)
            const focusedElement = page.locator(':focus');
            await expect(focusedElement).toBeVisible();
        });
    });
});

