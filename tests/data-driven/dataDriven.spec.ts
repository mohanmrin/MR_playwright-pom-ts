/**
 * Data-Driven Tests
 * Demonstrates data-driven testing using different data sources
 * The data source is configured via TEST_DATA_SOURCE environment variable
 */

import {expect, test} from '@playwright/test';
import {HomePage} from '../../src/pages/HomePage';
import {DataProvider, getEnabledTodoTestData} from '../../src/utils';
import {getCurrentDataSourceType} from '../../src/config/dataSource.config';
import type {TodoTestData} from '../../src/types';

// Get the current data source type for logging
const dataSource = getCurrentDataSourceType();

test.describe(`Data-Driven Todo Tests [Source: ${dataSource.toUpperCase()}]`, () => {
    let homePage: HomePage;
    let testData: TodoTestData[];

    test.beforeAll(async () => {
        // Load test data once before all tests
        testData = await getEnabledTodoTestData();
        console.log(`Loaded ${testData.length} enabled test cases from ${dataSource}`);
    });

    test.beforeEach(async ({page}) => {
        homePage = new HomePage(page);
        await homePage.navigate();
    });

    test('should load test data from configured source', async () => {
        // Verify data was loaded
        expect(testData).toBeDefined();
        expect(testData.length).toBeGreaterThan(0);

        // Log data source info
        const provider = DataProvider.getInstance();
        const config = provider.getConfig();
        console.log(`Data Source Type: ${config.type}`);
        console.log(`Total Test Cases: ${testData.length}`);
    });

    test('should add todos from data source', async () => {
        // Use first 3 test cases
        const testCases = testData.slice(0, 3);

        for (const testCase of testCases) {
            await test.step(`Adding: ${testCase.testName}`, async () => {
                await homePage.addTodo(testCase.todoTitle);
            });
        }

        // Verify count
        const expectedCount = testCases.reduce((sum, tc) => sum + tc.expectedCount, 0);
        await homePage.assertTodoCount(expectedCount);
    });

    test('should complete todos based on data', async () => {
        // Filter test cases that should be completed
        const completableTodos = testData.filter((tc) => tc.shouldComplete);

        if (completableTodos.length === 0) {
            test.skip();
            return;
        }

        // Add todos that should be completed
        for (const testCase of completableTodos.slice(0, 2)) {
            await homePage.addTodo(testCase.todoTitle);
        }

        // Complete them
        for (const testCase of completableTodos.slice(0, 2)) {
            await test.step(`Completing: ${testCase.testName}`, async () => {
                await homePage.completeTodo(testCase.todoTitle);
                await homePage.assertTodoCompleted(testCase.todoTitle);
            });
        }
    });
});

// Parameterized tests using test data
test.describe(`Parameterized Data-Driven Tests [Source: ${dataSource.toUpperCase()}]`, () => {
    let homePage: HomePage;

    test.beforeEach(async ({page}) => {
        homePage = new HomePage(page);
        await homePage.navigate();
    });

    // This test demonstrates running the same test with different data sets
    const testCases: TodoTestData[] = [];

    test.beforeAll(async () => {
        const data = await getEnabledTodoTestData();
        testCases.push(...data.slice(0, 5)); // Limit to 5 for demo
    });

    test('parameterized todo test @data-driven', async () => {
        // Skip if no test data
        if (testCases.length === 0) {
            test.skip();
            return;
        }

        for (const testCase of testCases) {
            await test.step(`Test: ${testCase.testName} (ID: ${testCase.id})`, async () => {
                // Add the todo
                await homePage.addTodo(testCase.todoTitle);

                // Verify it was added
                await expect(homePage.todoItems.filter({hasText: testCase.todoTitle})).toBeVisible();

                // Complete if required
                if (testCase.shouldComplete) {
                    await homePage.completeTodo(testCase.todoTitle);
                    await homePage.assertTodoCompleted(testCase.todoTitle);
                }

                // Clean up for next iteration
                await homePage.deleteTodo(testCase.todoTitle);
            });
        }
    });
});

