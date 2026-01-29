/**
 * Todo Application E2E Tests
 * Comprehensive tests for TodoMVC application
 * Demonstrates core Playwright features with POM pattern
 */

import {expect, test} from '../../src/fixtures/base.fixture';

test.describe('Todo Application @smoke', () => {
    test.beforeEach(async ({homePage}) => {
        await homePage.navigate();
    });

    test.describe('Adding Todos', () => {
        test('should add a new todo item', async ({homePage}) => {
            const todoText = 'Buy groceries';

            await homePage.addTodo(todoText);

            await homePage.assertTodoExists(todoText);
            await homePage.assertTodoCount(1);
        });

        test('should add multiple todo items', async ({homePage, sampleTodos}) => {
            const todoTitles = sampleTodos.map(t => t.title);

            await homePage.addTodos(todoTitles);

            await homePage.assertTodoCount(todoTitles.length);
            for (const title of todoTitles) {
                await homePage.assertTodoExists(title);
            }
        });

        test('should trim whitespace from todo text', async ({homePage}) => {
            await homePage.addTodo('   Trimmed todo   ');

            const todos = await homePage.getAllTodoTexts();
            expect(todos[0]).toBe('Trimmed todo');
        });

        test('should not add empty todo', async ({homePage}) => {
            await homePage.newTodoInput.fill('');
            await homePage.newTodoInput.press('Enter');

            await homePage.assertTodoCount(0);
        });

        test('should clear input after adding todo', async ({homePage}) => {
            await homePage.addTodo('New todo');

            await expect(homePage.newTodoInput).toHaveValue('');
        });
    });

    test.describe('Completing Todos', () => {
        test.beforeEach(async ({homePage}) => {
            await homePage.addTodos(['Todo 1', 'Todo 2', 'Todo 3']);
        });

        test('should complete a todo item', async ({homePage}) => {
            await homePage.completeTodo('Todo 1');

            await homePage.assertTodoCompleted('Todo 1');
            await homePage.assertTodoActive('Todo 2');
        });

        test('should uncomplete a completed todo', async ({homePage}) => {
            await homePage.completeTodo('Todo 1');
            await homePage.uncompleteTodo('Todo 1');

            await homePage.assertTodoActive('Todo 1');
        });

        test('should toggle all todos complete', async ({homePage}) => {
            await homePage.toggleAll();

            await homePage.assertTodoCompleted('Todo 1');
            await homePage.assertTodoCompleted('Todo 2');
            await homePage.assertTodoCompleted('Todo 3');
        });

        test('should toggle all todos incomplete', async ({homePage}) => {
            await homePage.toggleAll(); // Complete all
            await homePage.toggleAll(); // Uncomplete all

            await homePage.assertTodoActive('Todo 1');
            await homePage.assertTodoActive('Todo 2');
            await homePage.assertTodoActive('Todo 3');
        });
    });

    test.describe('Deleting Todos', () => {
        test.beforeEach(async ({homePage}) => {
            await homePage.addTodos(['Todo 1', 'Todo 2']);
        });

        test('should delete a todo item', async ({homePage}) => {
            await homePage.deleteTodo('Todo 1');

            await homePage.assertTodoNotExists('Todo 1');
            await homePage.assertTodoCount(1);
        });

        test('should clear completed todos', async ({homePage}) => {
            await homePage.completeTodo('Todo 1');
            await homePage.clearCompleted();

            await homePage.assertTodoNotExists('Todo 1');
            await homePage.assertTodoExists('Todo 2');
        });
    });

    test.describe('Editing Todos', () => {
        test.beforeEach(async ({homePage}) => {
            await homePage.addTodo('Original todo');
        });

        test('should edit a todo item', async ({homePage}) => {
            await homePage.editTodo('Original todo', 'Edited todo');

            await homePage.assertTodoExists('Edited todo');
            await homePage.assertTodoNotExists('Original todo');
        });
    });

    test.describe('Filtering Todos @regression', () => {
        test.beforeEach(async ({homePage}) => {
            await homePage.addTodos(['Active 1', 'Active 2', 'Completed 1']);
            await homePage.completeTodo('Completed 1');
        });

        test('should show all todos', async ({homePage}) => {
            await homePage.showAll();

            await homePage.assertTodoCount(3);
        });

        test('should show only active todos', async ({homePage}) => {
            await homePage.showActive();

            await homePage.assertTodoCount(2);
            await homePage.assertTodoExists('Active 1');
            await homePage.assertTodoExists('Active 2');
        });

        test('should show only completed todos', async ({homePage}) => {
            await homePage.showCompleted();

            await homePage.assertTodoCount(1);
            await homePage.assertTodoExists('Completed 1');
        });
    });

    test.describe('Footer and Count', () => {
        test('should show correct remaining count', async ({homePage}) => {
            await homePage.addTodos(['Todo 1', 'Todo 2', 'Todo 3']);

            await homePage.assertRemainingItemsText(3);

            await homePage.completeTodo('Todo 1');
            await homePage.assertRemainingItemsText(2);
        });

        test('should show footer when todos exist', async ({homePage}) => {
            await homePage.addTodo('Todo 1');

            await homePage.assertFooterVisible();
        });

        test('should hide footer when no todos', async ({homePage}) => {
            await homePage.assertFooterHidden();
        });

        test('should show clear completed button when completed todos exist', async ({homePage}) => {
            await homePage.addTodo('Todo 1');
            await homePage.completeTodo('Todo 1');

            await homePage.assertClearCompletedVisible();
        });
    });
});

