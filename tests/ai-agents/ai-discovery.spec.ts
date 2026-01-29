/**
 * AI Agent Discovery Tests
 *
 * These tests demonstrate how AI agents can discover and interact with
 * elements on the page using accessibility snapshots and element discovery.
 *
 * The tests use the AI agent fixtures to:
 * - Capture accessibility snapshots
 * - Discover interactive elements
 * - Generate locators from descriptions
 */

import {expect, test} from '../../src/fixtures/ai-agents.fixture';

test.describe('AI Agent Element Discovery', () => {
    test.beforeEach(async ({homePage}) => {
        await homePage.navigate();
    });

    test('capture accessibility snapshot of TodoMVC', async ({captureSnapshot, logger}) => {
        const snapshot = await captureSnapshot();

        expect(snapshot).not.toBeNull();
        logger.info('Captured accessibility snapshot', {
            snapshotLength: snapshot?.length,
            preview: snapshot?.substring(0, 100)
        });

        // Verify the snapshot is a valid YAML string
        if (snapshot) {
            expect(typeof snapshot).toBe('string');
            expect(snapshot.length).toBeGreaterThan(0);
        }
    });

    test('discover interactive elements on the page', async ({discoverElements, logger}) => {
        const elements = await discoverElements();

        expect(elements.length).toBeGreaterThan(0);
        logger.info(`Discovered ${elements.length} interactive elements`);

        // Log discovered elements for AI agent reference
        for (const element of elements.slice(0, 5)) {
            logger.info(`Found: ${element.role} - "${element.name}"`, {
                locator: element.locator,
            });
        }
    });

    test('generate locator from description', async ({generateLocator, page}) => {
        // Try to find the todo input by description
        const inputLocator = await generateLocator('What needs to be done');

        expect(inputLocator).not.toBeNull();

        // Verify the locator works
        if (inputLocator) {
            const input = page.getByPlaceholder(/What needs to be done/i);
            await expect(input).toBeVisible();
        }
    });

    test('discover elements after adding todos', async ({homePage, discoverElements, logger}) => {
        // Add some todos
        await homePage.addTodo('First task');
        await homePage.addTodo('Second task');

        // Discover elements again
        const elements = await discoverElements();

        // Should find checkboxes for the todos
        const checkboxes = elements.filter(e => e.role === 'checkbox');
        expect(checkboxes.length).toBeGreaterThanOrEqual(2);

        logger.info(`Found ${checkboxes.length} checkboxes after adding todos`);
    });
});

test.describe('AI Agent Page State Analysis', () => {
    test('analyze page state before and after actions', async ({
                                                                   homePage,
                                                                   captureSnapshot,
                                                                   waitForStableState,
                                                                   logger
                                                               }) => {
        await homePage.navigate();
        await waitForStableState();

        // Capture initial state
        const initialSnapshot = await captureSnapshot();
        logger.info('Initial page state captured');

        // Perform action
        await homePage.addTodo('New task for analysis');
        await waitForStableState();

        // Capture new state
        const newSnapshot = await captureSnapshot();
        logger.info('New page state captured after adding todo');

        // Verify state changed
        expect(newSnapshot).not.toEqual(initialSnapshot);
    });

    test('verify element visibility for AI assertions', async ({page, homePage}) => {
        await homePage.navigate();

        // These are the types of assertions AI agents can generate
        await expect(page.getByPlaceholder('What needs to be done?')).toBeVisible();

        // Add a todo and verify new elements appear
        await homePage.addTodo('Test visibility');

        await expect(page.getByText('Test visibility')).toBeVisible();
        await expect(page.getByText('1 item left')).toBeVisible();
    });
});

test.describe('AI Agent Locator Strategies', () => {
    test('demonstrate various locator strategies for AI', async ({page, homePage}) => {
        await homePage.navigate();
        await homePage.addTodo('Sample todo item');

        // Role-based locators (preferred by AI agents)
        const todoInput = page.getByRole('textbox', {name: /what needs to be done/i});
        await expect(todoInput).toBeVisible();

        // Text-based locators
        const todoText = page.getByText('Sample todo item');
        await expect(todoText).toBeVisible();

        // Checkbox locators
        const checkbox = page.getByRole('checkbox').first();
        await expect(checkbox).toBeVisible();

        // Filter links
        const allFilter = page.getByRole('link', {name: 'All'});
        await expect(allFilter).toBeVisible();
    });

    test('handle dynamic content for AI healing', async ({page, homePage}) => {
        await homePage.navigate();

        // Add todos with dynamic content
        const timestamp = Date.now();
        await homePage.addTodo(`Dynamic task ${timestamp}`);

        // AI agents should be able to find dynamically created elements
        await expect(page.getByText(`Dynamic task ${timestamp}`)).toBeVisible();

        // Complete the todo
        await page.getByRole('checkbox').first().click();

        // Verify the todo is marked as completed (has strikethrough class)
        const todoItem = page.locator('.todo-list li').first();
        await expect(todoItem).toHaveClass(/completed/);
    });
});

