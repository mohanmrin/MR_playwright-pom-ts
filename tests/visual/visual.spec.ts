/**
 * Visual Regression Tests
 * Demonstrates Playwright's screenshot comparison capabilities
 * Tests visual appearance and layout consistency
 */

import {expect, test} from '@playwright/test';
import {HomePage} from '../../src/pages/HomePage';

test.describe('Visual Regression Tests @visual', () => {
    let homePage: HomePage;

    test.beforeEach(async ({page}) => {
        homePage = new HomePage(page);
        await homePage.navigate();
    });

    test.describe('Page Screenshots', () => {
        test('should match empty state screenshot', async ({page}) => {
            await expect(page).toHaveScreenshot('empty-state.png', {
                maxDiffPixels: 100,
            });
        });

        test('should match state with todos', async ({page}) => {
            await homePage.addTodos(['Todo 1', 'Todo 2', 'Todo 3']);

            await expect(page).toHaveScreenshot('with-todos.png', {
                maxDiffPixels: 100,
            });
        });

        test('should match completed todos state', async ({page}) => {
            await homePage.addTodos(['Todo 1', 'Todo 2']);
            await homePage.completeTodo('Todo 1');

            await expect(page).toHaveScreenshot('completed-todo.png', {
                maxDiffPixels: 100,
            });
        });

        test('should match filtered view', async ({page}) => {
            await homePage.addTodos(['Active', 'Completed']);
            await homePage.completeTodo('Completed');
            await homePage.showActive();

            await expect(page).toHaveScreenshot('active-filter.png', {
                maxDiffPixels: 100,
            });
        });
    });

    test.describe('Element Screenshots', () => {
        test('should match input field screenshot', async () => {
            await expect(homePage.newTodoInput).toHaveScreenshot('input-field.png');
        });

        test('should match todo item screenshot', async () => {
            await homePage.addTodo('Screenshot todo');

            const todoItem = homePage.getTodoByText('Screenshot todo');
            await expect(todoItem).toHaveScreenshot('todo-item.png');
        });

        test('should match footer screenshot', async () => {
            await homePage.addTodos(['Todo 1', 'Todo 2']);

            await expect(homePage.footer).toHaveScreenshot('footer.png');
        });

        test('should match completed todo item screenshot', async () => {
            await homePage.addTodo('Completed item');
            await homePage.completeTodo('Completed item');

            const todoItem = homePage.getTodoByText('Completed item');
            await expect(todoItem).toHaveScreenshot('completed-item.png');
        });
    });

    test.describe('Full Page Screenshots', () => {
        test('should match full page screenshot', async ({page}) => {
            await homePage.addTodos(['Todo 1', 'Todo 2', 'Todo 3', 'Todo 4', 'Todo 5']);

            await expect(page).toHaveScreenshot('full-page.png', {
                fullPage: true,
                maxDiffPixels: 200,
            });
        });
    });

    test.describe('Screenshot with Masking', () => {
        test('should match screenshot with masked dynamic content', async ({page}) => {
            await homePage.addTodo('Dynamic content');

            // Mask elements that might change (like timestamps)
            await expect(page).toHaveScreenshot('masked-screenshot.png', {
                mask: [homePage.todoCount],
                maxDiffPixels: 100,
            });
        });
    });

    test.describe('Screenshot Options', () => {
        test('should capture screenshot with custom clip', async ({page}) => {
            await homePage.addTodos(['Todo 1', 'Todo 2']);

            // Capture only a portion of the page
            const screenshot = await page.screenshot({
                clip: {x: 0, y: 0, width: 500, height: 300},
            });

            expect(screenshot).toBeTruthy();
            expect(screenshot.length).toBeGreaterThan(0);
        });

        test('should capture screenshot with animations disabled', async ({page}) => {
            await homePage.addTodo('Animated todo');

            await expect(page).toHaveScreenshot('no-animations.png', {
                animations: 'disabled',
                maxDiffPixels: 100,
            });
        });

        test('should capture screenshot with custom threshold', async ({page}) => {
            await homePage.addTodo('Threshold test');

            await expect(page).toHaveScreenshot('threshold-test.png', {
                threshold: 0.3, // 30% difference allowed per pixel
                maxDiffPixelRatio: 0.1, // 10% of pixels can differ
            });
        });
    });

    test.describe('Responsive Screenshots', () => {
        test('should match mobile viewport screenshot', async ({page}) => {
            await page.setViewportSize({width: 375, height: 667});
            await homePage.addTodos(['Mobile todo 1', 'Mobile todo 2']);

            await expect(page).toHaveScreenshot('mobile-view.png', {
                maxDiffPixels: 100,
            });
        });

        test('should match tablet viewport screenshot', async ({page}) => {
            await page.setViewportSize({width: 768, height: 1024});
            await homePage.addTodos(['Tablet todo 1', 'Tablet todo 2']);

            await expect(page).toHaveScreenshot('tablet-view.png', {
                maxDiffPixels: 100,
            });
        });

        test('should match desktop viewport screenshot', async ({page}) => {
            await page.setViewportSize({width: 1920, height: 1080});
            await homePage.addTodos(['Desktop todo 1', 'Desktop todo 2']);

            await expect(page).toHaveScreenshot('desktop-view.png', {
                maxDiffPixels: 100,
            });
        });
    });

    test.describe('Dark Mode Screenshots', () => {
        test('should match dark mode screenshot', async ({page}) => {
            // Emulate dark color scheme
            await page.emulateMedia({colorScheme: 'dark'});
            await homePage.addTodo('Dark mode todo');

            await expect(page).toHaveScreenshot('dark-mode.png', {
                maxDiffPixels: 100,
            });
        });

        test('should match light mode screenshot', async ({page}) => {
            await page.emulateMedia({colorScheme: 'light'});
            await homePage.addTodo('Light mode todo');

            await expect(page).toHaveScreenshot('light-mode.png', {
                maxDiffPixels: 100,
            });
        });
    });
});

