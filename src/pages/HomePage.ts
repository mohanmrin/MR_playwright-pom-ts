/**
 * @fileoverview Home Page Object for TodoMVC Application
 * @description Page object for the TodoMVC demo application home page.
 * Demonstrates todo list management functionality with comprehensive
 * methods for adding, completing, editing, and filtering todos.
 * @module pages/HomePage
 * @author Vicky
 * @version 1.0.0
 */

import {BrowserContext, expect, Locator, Page} from '@playwright/test';
import {BasePage} from './BasePage';
import type {TodoItem} from '../types';

/**
 * Home Page Object for TodoMVC Application
 *
 * @class HomePage
 * @extends {BasePage}
 *
 * @description
 * HomePage encapsulates all interactions with the TodoMVC application's main page.
 * It provides methods for managing todo items including creation, completion,
 * editing, deletion, and filtering.
 *
 * ## Features:
 * - Add single or multiple todos
 * - Complete/uncomplete todos
 * - Edit todo titles inline
 * - Delete todos
 * - Filter by All/Active/Completed
 * - Toggle all todos
 * - Clear completed todos
 * - Comprehensive assertions
 *
 * ## Locator Strategies Used:
 * - `getByPlaceholder()` - For input fields
 * - `getByLabel()` - For labeled elements
 * - `getByRole()` - For semantic elements
 * - CSS selectors - For specific todo elements
 *
 * @example
 * // Basic usage
 * const homePage = new HomePage(page);
 * await homePage.navigate();
 * await homePage.addTodo('Buy groceries');
 * await homePage.assertTodoExists('Buy groceries');
 *
 * @example
 * // Complete and verify todo
 * await homePage.addTodo('Walk the dog');
 * await homePage.completeTodo('Walk the dog');
 * await homePage.assertTodoCompleted('Walk the dog');
 *
 * @example
 * // Filter todos
 * await homePage.showCompleted();
 * await homePage.assertTodoCount(1);
 *
 * @see {@link BasePage} - Parent class with common functionality
 * @see {@link TodoItem} - Todo item type definition
 */
export class HomePage extends BasePage {
    /**
     * Page URL path
     * @readonly
     * @type {string}
     */
    readonly pageUrl = '/todomvc/#/';

    /**
     * Expected page title
     * @readonly
     * @type {string}
     */
    readonly pageTitle = 'TodoMVC';

    // ============ Page Locators ============

    /**
     * Input field for adding new todos
     * @readonly
     * @type {Locator}
     */
    readonly newTodoInput: Locator;

    /**
     * Checkbox to toggle all todos complete/incomplete
     * @readonly
     * @type {Locator}
     */
    readonly toggleAllCheckbox: Locator;

    /**
     * Container for all todo items
     * @readonly
     * @type {Locator}
     */
    readonly todoList: Locator;

    /**
     * All todo list items
     * @readonly
     * @type {Locator}
     */
    readonly todoItems: Locator;

    /**
     * Labels containing todo text
     * @readonly
     * @type {Locator}
     */
    readonly todoLabels: Locator;

    /**
     * Checkboxes for completing todos
     * @readonly
     * @type {Locator}
     */
    readonly todoCheckboxes: Locator;

    /**
     * Delete buttons for todos (visible on hover)
     * @readonly
     * @type {Locator}
     */
    readonly todoDeleteButtons: Locator;

    /**
     * "All" filter link
     * @readonly
     * @type {Locator}
     */
    readonly filterAll: Locator;

    /**
     * "Active" filter link
     * @readonly
     * @type {Locator}
     */
    readonly filterActive: Locator;

    /**
     * "Completed" filter link
     * @readonly
     * @type {Locator}
     */
    readonly filterCompleted: Locator;

    /**
     * Element showing remaining item count
     * @readonly
     * @type {Locator}
     */
    readonly todoCount: Locator;

    /**
     * Button to clear all completed todos
     * @readonly
     * @type {Locator}
     */
    readonly clearCompletedButton: Locator;

    /**
     * Footer container with filters and count
     * @readonly
     * @type {Locator}
     */
    readonly footer: Locator;

    /**
     * Creates an instance of HomePage
     *
     * @constructor
     * @param {Page} page - Playwright Page instance
     * @param {BrowserContext} [context] - Optional browser context
     *
     * @description
     * Initializes all locators using Playwright's recommended locator strategies
     * for maximum stability and readability.
     *
     * @example
     * const homePage = new HomePage(page);
     * const homePageWithContext = new HomePage(page, context);
     */
    constructor(page: Page, context?: BrowserContext) {
        super(page, context);

        // Initialize locators using Playwright's recommended locator strategies
        this.newTodoInput = page.getByPlaceholder('What needs to be done?');
        this.toggleAllCheckbox = page.getByLabel('Mark all as complete');

        this.todoList = page.locator('.todo-list');
        this.todoItems = page.locator('.todo-list li');
        this.todoLabels = page.locator('.todo-list li label');
        this.todoCheckboxes = page.locator('.todo-list li .toggle');
        this.todoDeleteButtons = page.locator('.todo-list li .destroy');

        this.filterAll = page.getByRole('link', {name: 'All'});
        this.filterActive = page.getByRole('link', {name: 'Active'});
        this.filterCompleted = page.getByRole('link', {name: 'Completed'});

        this.todoCount = page.locator('.todo-count');
        this.clearCompletedButton = page.getByRole('button', {name: 'Clear completed'});
        this.footer = page.locator('.footer');
    }

    // ============ Todo Actions ============

    /**
     * Add a new todo item
     *
     * @async
     * @param {string} title - The todo title to add
     * @returns {Promise<void>}
     *
     * @description
     * Types the title into the input field, presses Enter, and waits for the
     * todo to appear in the list.
     *
     * @example
     * await homePage.addTodo('Buy groceries');
     */
    async addTodo(title: string): Promise<void> {
        this.logger.info(`Adding todo: ${title}`);
        await this.newTodoInput.fill(title);
        await this.newTodoInput.press('Enter');
        // Wait for the todo to appear
        await expect(this.todoItems.filter({hasText: title})).toBeVisible();
    }

    /**
     * Add multiple todo items
     *
     * @async
     * @param {string[]} titles - Array of todo titles to add
     * @returns {Promise<void>}
     *
     * @description
     * Adds multiple todos sequentially.
     *
     * @example
     * await homePage.addTodos(['Buy groceries', 'Walk the dog', 'Do laundry']);
     */
    async addTodos(titles: string[]): Promise<void> {
        for (const title of titles) {
            await this.addTodo(title);
        }
    }

    /**
     * Get a todo item locator by its text
     *
     * @param {string} text - Text to match in the todo
     * @returns {Locator} Locator for the matching todo item
     *
     * @description
     * Returns a locator for the todo item containing the specified text.
     *
     * @example
     * const groceryTodo = homePage.getTodoByText('Buy groceries');
     */
    getTodoByText(text: string): Locator {
        return this.todoItems.filter({hasText: text});
    }

    /**
     * Get a todo item locator by index
     *
     * @param {number} index - Zero-based index of the todo
     * @returns {Locator} Locator for the todo at the specified index
     *
     * @example
     * const firstTodo = homePage.getTodoByIndex(0);
     */
    getTodoByIndex(index: number): Locator {
        return this.todoItems.nth(index);
    }

    /**
     * Mark a todo as completed
     *
     * @async
     * @param {string} title - Title of the todo to complete
     * @returns {Promise<void>}
     *
     * @description
     * Checks the toggle checkbox to mark the todo as completed.
     *
     * @example
     * await homePage.completeTodo('Buy groceries');
     */
    async completeTodo(title: string): Promise<void> {
        this.logger.info(`Completing todo: ${title}`);
        const todoItem = this.getTodoByText(title);
        await todoItem.locator('.toggle').check();
    }

    /**
     * Mark a todo as incomplete
     *
     * @async
     * @param {string} title - Title of the todo to uncomplete
     * @returns {Promise<void>}
     *
     * @description
     * Unchecks the toggle checkbox to mark the todo as active.
     *
     * @example
     * await homePage.uncompleteTodo('Buy groceries');
     */
    async uncompleteTodo(title: string): Promise<void> {
        this.logger.info(`Uncompleting todo: ${title}`);
        const todoItem = this.getTodoByText(title);
        await todoItem.locator('.toggle').uncheck();
    }

    /**
     * Delete a todo item
     *
     * @async
     * @param {string} title - Title of the todo to delete
     * @returns {Promise<void>}
     *
     * @description
     * Hovers over the todo to reveal the delete button, clicks it,
     * and waits for the todo to be removed.
     *
     * @example
     * await homePage.deleteTodo('Buy groceries');
     */
    async deleteTodo(title: string): Promise<void> {
        this.logger.info(`Deleting todo: ${title}`);
        const todoItem = this.getTodoByText(title);
        await todoItem.hover();
        await todoItem.locator('.destroy').click();
        await expect(todoItem).toBeHidden();
    }

    /**
     * Edit a todo item's title
     *
     * @async
     * @param {string} currentTitle - Current title of the todo
     * @param {string} newTitle - New title to set
     * @returns {Promise<void>}
     *
     * @description
     * Double-clicks to enter edit mode, clears the input, types new title,
     * and presses Enter to save.
     *
     * @example
     * await homePage.editTodo('Buy groceries', 'Buy organic groceries');
     */
    async editTodo(currentTitle: string, newTitle: string): Promise<void> {
        this.logger.info(`Editing todo: ${currentTitle} -> ${newTitle}`);
        const todoItem = this.getTodoByText(currentTitle);
        await todoItem.locator('label').dblclick();
        const editInput = todoItem.locator('.edit');
        await editInput.fill(newTitle);
        await editInput.press('Enter');
    }

    /**
     * Toggle all todos complete/incomplete
     *
     * @async
     * @returns {Promise<void>}
     *
     * @description
     * Clicks the "toggle all" checkbox to complete or uncomplete all todos.
     *
     * @example
     * await homePage.toggleAll();
     */
    async toggleAll(): Promise<void> {
        this.logger.info('Toggling all todos');
        await this.toggleAllCheckbox.click();
    }

    /**
     * Clear all completed todos
     *
     * @async
     * @returns {Promise<void>}
     *
     * @description
     * Clicks the "Clear completed" button to remove all completed todos.
     *
     * @example
     * await homePage.clearCompleted();
     */
    async clearCompleted(): Promise<void> {
        this.logger.info('Clearing completed todos');
        await this.clearCompletedButton.click();
    }

    // ============ Filter Actions ============

    /**
     * Show all todos (remove filter)
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await homePage.showAll();
     */
    async showAll(): Promise<void> {
        await this.filterAll.click();
        await expect(this.filterAll).toHaveClass(/selected/);
    }

    /**
     * Show only active (incomplete) todos
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await homePage.showActive();
     */
    async showActive(): Promise<void> {
        await this.filterActive.click();
        await expect(this.filterActive).toHaveClass(/selected/);
    }

    /**
     * Show only completed todos
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await homePage.showCompleted();
     */
    async showCompleted(): Promise<void> {
        await this.filterCompleted.click();
        await expect(this.filterCompleted).toHaveClass(/selected/);
    }

    // ============ Getter Methods ============

    /**
     * Get the count of visible todos
     *
     * @async
     * @returns {Promise<number>} Number of todo items
     *
     * @example
     * const count = await homePage.getTodoCount();
     */
    async getTodoCount(): Promise<number> {
        return await this.todoItems.count();
    }

    /**
     * Get text of all visible todos
     *
     * @async
     * @returns {Promise<string[]>} Array of todo titles
     *
     * @example
     * const titles = await homePage.getAllTodoTexts();
     * console.log(titles); // ['Buy groceries', 'Walk the dog']
     */
    async getAllTodoTexts(): Promise<string[]> {
        return await this.todoLabels.allTextContents();
    }

    /**
     * Get the remaining items count text
     *
     * @async
     * @returns {Promise<string>} The count text (e.g., "2 items left")
     *
     * @example
     * const text = await homePage.getRemainingCount();
     */
    async getRemainingCount(): Promise<string> {
        return await this.getText(this.todoCount);
    }

    /**
     * Check if a todo is completed
     *
     * @async
     * @param {string} title - Title of the todo to check
     * @returns {Promise<boolean>} True if completed
     *
     * @example
     * if (await homePage.isTodoCompleted('Buy groceries')) { ... }
     */
    async isTodoCompleted(title: string): Promise<boolean> {
        const todoItem = this.getTodoByText(title);
        return await todoItem.locator('.toggle').isChecked();
    }

    // ============ Assertion Methods ============

    /**
     * Assert a todo exists in the list
     *
     * @async
     * @param {string} title - Title of the todo
     * @returns {Promise<void>}
     *
     * @example
     * await homePage.assertTodoExists('Buy groceries');
     */
    async assertTodoExists(title: string): Promise<void> {
        await expect(this.getTodoByText(title)).toBeVisible();
    }

    /**
     * Assert a todo does not exist in the list
     *
     * @async
     * @param {string} title - Title of the todo
     * @returns {Promise<void>}
     *
     * @example
     * await homePage.assertTodoNotExists('Deleted todo');
     */
    async assertTodoNotExists(title: string): Promise<void> {
        await expect(this.getTodoByText(title)).toBeHidden();
    }

    /**
     * Assert the number of visible todos
     *
     * @async
     * @param {number} expectedCount - Expected count
     * @returns {Promise<void>}
     *
     * @example
     * await homePage.assertTodoCount(3);
     */
    async assertTodoCount(expectedCount: number): Promise<void> {
        await expect(this.todoItems).toHaveCount(expectedCount);
    }

    /**
     * Assert a todo is marked as completed
     *
     * @async
     * @param {string} title - Title of the todo
     * @returns {Promise<void>}
     *
     * @example
     * await homePage.assertTodoCompleted('Buy groceries');
     */
    async assertTodoCompleted(title: string): Promise<void> {
        const todoItem = this.getTodoByText(title);
        await expect(todoItem).toHaveClass(/completed/);
    }

    /**
     * Assert a todo is active (not completed)
     *
     * @async
     * @param {string} title - Title of the todo
     * @returns {Promise<void>}
     *
     * @example
     * await homePage.assertTodoActive('Buy groceries');
     */
    async assertTodoActive(title: string): Promise<void> {
        const todoItem = this.getTodoByText(title);
        await expect(todoItem).not.toHaveClass(/completed/);
    }

    /**
     * Assert the remaining items text
     *
     * @async
     * @param {number} count - Expected remaining count
     * @returns {Promise<void>}
     *
     * @description
     * Handles singular/plural: "1 item left" vs "2 items left"
     *
     * @example
     * await homePage.assertRemainingItemsText(2);
     */
    async assertRemainingItemsText(count: number): Promise<void> {
        const expectedText = count === 1 ? '1 item left' : `${count} items left`;
        await expect(this.todoCount).toContainText(expectedText);
    }

    /**
     * Assert the new todo input is focused
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await homePage.assertInputFocused();
     */
    async assertInputFocused(): Promise<void> {
        await expect(this.newTodoInput).toBeFocused();
    }

    /**
     * Assert footer is visible (when todos exist)
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await homePage.assertFooterVisible();
     */
    async assertFooterVisible(): Promise<void> {
        await expect(this.footer).toBeVisible();
    }

    /**
     * Assert footer is hidden (when no todos)
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await homePage.assertFooterHidden();
     */
    async assertFooterHidden(): Promise<void> {
        await expect(this.footer).toBeHidden();
    }

    /**
     * Assert clear completed button is visible
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await homePage.assertClearCompletedVisible();
     */
    async assertClearCompletedVisible(): Promise<void> {
        await expect(this.clearCompletedButton).toBeVisible();
    }

    /**
     * Assert clear completed button is hidden
     *
     * @async
     * @returns {Promise<void>}
     *
     * @example
     * await homePage.assertClearCompletedHidden();
     */
    async assertClearCompletedHidden(): Promise<void> {
        await expect(this.clearCompletedButton).toBeHidden();
    }

    // ============ Composite Actions ============

    /**
     * Create todos from an array of TodoItem objects
     *
     * @async
     * @param {TodoItem[]} items - Array of todo items to create
     * @returns {Promise<void>}
     *
     * @description
     * Creates todos and optionally marks them as completed based on the
     * completed property of each item.
     *
     * @example
     * await homePage.createTodosFromData([
     *   { title: 'Buy groceries', completed: false },
     *   { title: 'Walk the dog', completed: true }
     * ]);
     */
    async createTodosFromData(items: TodoItem[]): Promise<void> {
        for (const item of items) {
            await this.addTodo(item.title);
            if (item.completed) {
                await this.completeTodo(item.title);
            }
        }
    }

    /**
     * Get the current state of all todos
     *
     * @async
     * @returns {Promise<TodoItem[]>} Array of TodoItem objects
     *
     * @description
     * Captures the current state of all todos including title and completion status.
     *
     * @example
     * const state = await homePage.getTodoState();
     * console.log(state);
     * // [{ title: 'Buy groceries', completed: false }, ...]
     */
    async getTodoState(): Promise<TodoItem[]> {
        const count = await this.getTodoCount();
        const items: TodoItem[] = [];

        for (let i = 0; i < count; i++) {
            const todoItem = this.getTodoByIndex(i);
            const title = await todoItem.locator('label').textContent() || '';
            const completed = await todoItem.locator('.toggle').isChecked();
            items.push({title: title.trim(), completed});
        }

        return items;
    }
}

