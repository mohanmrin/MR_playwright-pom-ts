/**
 * @fileoverview Base Test Fixtures for Playwright Tests
 * @description Custom fixtures extending Playwright's test with page objects and utilities.
 * Demonstrates test-scoped and worker-scoped fixtures with Allure integration.
 * @module fixtures/base.fixture
 * @author Vicky
 * @version 1.0.0
 */

import {expect, Page, test as base} from '@playwright/test';
import {HomePage} from '../pages/HomePage';
import {LoginPage} from '../pages/LoginPage';
import {NavigationComponent} from '../components/NavigationComponent';
import {ModalComponent} from '../components/ModalComponent';
import {FormComponent} from '../components/FormComponent';
import {Logger} from '../utils/logger';
import {TestDataManager} from '../utils/testData';
import {attachPageStateOnFailure, attachScreenshotOnFailure} from '../utils/allureHelper';
import type {TodoItem, User} from '../types';

/**
 * Custom test-scoped fixtures type definition
 *
 * @typedef {Object} CustomFixtures
 * @property {HomePage} homePage - Home page object
 * @property {LoginPage} loginPage - Login page object
 * @property {NavigationComponent} navigation - Navigation component
 * @property {ModalComponent} modal - Modal component
 * @property {FormComponent} form - Form component
 * @property {Logger} logger - Test-scoped logger
 * @property {TestDataManager} testData - Test data manager
 * @property {Page} authenticatedPage - Pre-authenticated page
 * @property {User} testUser - Test user data
 * @property {TodoItem[]} sampleTodos - Sample todo items
 */
type CustomFixtures = {
    // Page Objects (test-scoped)
    homePage: HomePage;
    loginPage: LoginPage;

    // Components (test-scoped)
    navigation: NavigationComponent;
    modal: ModalComponent;
    form: FormComponent;

    // Utilities (test-scoped)
    logger: Logger;
    testData: TestDataManager;

    // Test helpers
    authenticatedPage: Page;
    testUser: User;
    sampleTodos: TodoItem[];
};

/**
 * Worker-scoped fixtures type definition
 *
 * @typedef {Object} WorkerFixtures
 * @property {Logger} workerLogger - Worker-scoped logger
 * @property {TestDataManager} sharedTestData - Shared test data manager
 */
type WorkerFixtures = {
    // Worker-scoped fixtures (shared across tests in same worker)
    workerLogger: Logger;
    sharedTestData: TestDataManager;
};

/**
 * Extended test with custom fixtures
 *
 * @description
 * Provides page objects, components, and utilities as fixtures.
 * Test-scoped fixtures are created fresh for each test.
 * Worker-scoped fixtures are shared across tests in the same worker.
 *
 * @example
 * import { test, expect } from './fixtures/base.fixture';
 *
 * test('add todo', async ({ homePage, testData }) => {
 *   const todo = testData.getTodo();
 *   await homePage.navigate();
 *   await homePage.addTodo(todo.title);
 * });
 */
export const test = base.extend<CustomFixtures, WorkerFixtures>({
    // ============ Page Object Fixtures (Test-Scoped) ============

    /**
     * Home page fixture - creates new instance for each test
     */
    homePage: async ({page}, use) => {
        const homePage = new HomePage(page);
        await use(homePage);
    },

    /**
     * Login page fixture
     */
    loginPage: async ({page}, use) => {
        const loginPage = new LoginPage(page);
        await use(loginPage);
    },

    // ============ Component Fixtures (Test-Scoped) ============

    /**
     * Navigation component fixture
     */
    navigation: async ({page}, use) => {
        const navigation = new NavigationComponent(page);
        await use(navigation);
    },

    /**
     * Modal component fixture
     */
    modal: async ({page}, use) => {
        const modal = new ModalComponent(page);
        await use(modal);
    },

    /**
     * Form component fixture
     */
    form: async ({page}, use) => {
        const form = new FormComponent(page);
        await use(form);
    },

    // ============ Utility Fixtures (Test-Scoped) ============

    /**
     * Logger fixture - creates test-specific logger
     */
    logger: async ({}, use, testInfo) => {
        const logger = new Logger(`Test: ${testInfo.title}`);
        logger.info(`Starting test: ${testInfo.title}`);

        await use(logger);

        logger.info(`Finished test: ${testInfo.title} - ${testInfo.status}`);
    },

    /**
     * Test data manager fixture
     */
    testData: async ({}, use) => {
        const testData = new TestDataManager();
        await use(testData);
    },

    // ============ Test Helper Fixtures ============

    /**
     * Test user fixture - provides a test user for each test
     */
    testUser: async ({testData}, use) => {
        const user = testData.getUser();
        await use(user);
    },

    /**
     * Sample todos fixture - provides sample todo items
     */
    sampleTodos: async ({testData}, use) => {
        const todos = testData.getSampleTodos();
        await use(todos);
    },

    /**
     * Authenticated page fixture
     * Creates a page with pre-authenticated state
     */
    authenticatedPage: async ({browser}, use) => {
        // Create a new context with stored auth state
        const context = await browser.newContext({
            storageState: '.auth/user.json',
        });
        const page = await context.newPage();

        await use(page);

        // Cleanup
        await context.close();
    },

    // ============ Worker-Scoped Fixtures ============

    /**
     * Worker logger - shared across all tests in the worker
     */
    workerLogger: [async ({}, use, workerInfo) => {
        const logger = new Logger(`Worker ${workerInfo.workerIndex}`);
        logger.info(`Worker ${workerInfo.workerIndex} started`);

        await use(logger);

        logger.info(`Worker ${workerInfo.workerIndex} finished`);
    }, {scope: 'worker'}],

    /**
     * Shared test data - worker-scoped for efficiency
     */
    sharedTestData: [async ({}, use) => {
        const testData = new TestDataManager();
        await use(testData);
    }, {scope: 'worker'}],
});

/**
 * Auto-attach screenshots and page state on test failure for Allure reporting
 * This hook runs after each test and captures debugging artifacts when tests fail
 */
test.afterEach(async ({page}, testInfo) => {
    // Attach screenshot on failure for Allure report
    await attachScreenshotOnFailure(page, testInfo);

    // Attach page state (URL, title, error) on failure
    await attachPageStateOnFailure(page, testInfo);
});

// Re-export expect for convenience
export {expect};

