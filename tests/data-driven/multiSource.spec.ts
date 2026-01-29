/**
 * Multi-Source Data-Driven Tests
 * Demonstrates how to explicitly use different data sources in tests
 */

import {expect, test} from '@playwright/test';
import {HomePage} from '../../src/pages/HomePage';
import {CsvDataReader, DatabaseDataReader, ExcelDataReader, JsonDataReader} from '../../src/utils/dataReaders';
import type {TodoTestData} from '../../src/types';
import path from 'path';

// Paths to data files
const DATA_DIR = path.resolve(__dirname, '../../src/data');
const JSON_PATH = path.join(DATA_DIR, 'testdata.json');
const CSV_PATH = path.join(DATA_DIR, 'testdata.csv');
const EXCEL_PATH = path.join(DATA_DIR, 'testdata.xlsx');
const DB_PATH = path.join(DATA_DIR, 'testdata.db');

test.describe('Multi-Source Data Tests', () => {
    let homePage: HomePage;

    test.beforeEach(async ({page}) => {
        homePage = new HomePage(page);
        await homePage.navigate();
    });

    test('should read and use data from JSON file', async () => {
        const reader = new JsonDataReader(JSON_PATH, 'todos');
        const testData = await reader.readEnabled<TodoTestData>();

        expect(testData.length).toBeGreaterThan(0);
        console.log(`JSON: Loaded ${testData.length} enabled test cases`);

        // Use first test case
        const testCase = testData[0];
        await homePage.addTodo(testCase.todoTitle);
        await expect(homePage.todoItems.filter({hasText: testCase.todoTitle})).toBeVisible();
    });

    test('should read and use data from CSV file', async () => {
        const reader = new CsvDataReader(CSV_PATH);
        const testData = await reader.readEnabled<TodoTestData>();

        expect(testData.length).toBeGreaterThan(0);
        console.log(`CSV: Loaded ${testData.length} enabled test cases`);

        // Use first test case
        const testCase = testData[0];
        await homePage.addTodo(testCase.todoTitle);
        await expect(homePage.todoItems.filter({hasText: testCase.todoTitle})).toBeVisible();
    });

    test('should read and use data from Excel file', async () => {
        const reader = new ExcelDataReader(EXCEL_PATH, 'todos');
        const testData = await reader.readEnabled<TodoTestData>();

        expect(testData.length).toBeGreaterThan(0);
        console.log(`Excel: Loaded ${testData.length} enabled test cases`);
        console.log(`Excel Sheets: ${reader.getSheetNames().join(', ')}`);

        // Use first test case
        const testCase = testData[0];
        await homePage.addTodo(testCase.todoTitle);
        await expect(homePage.todoItems.filter({hasText: testCase.todoTitle})).toBeVisible();
    });

    test('should read and use data from SQLite database', async () => {
        const reader = new DatabaseDataReader(DB_PATH, 'todos');
        const testData = await reader.readEnabled<TodoTestData>();

        expect(testData.length).toBeGreaterThan(0);
        console.log(`Database: Loaded ${testData.length} enabled test cases`);
        console.log(`Available Tables: ${reader.getTableNames().join(', ')}`);

        // Use first test case
        const testCase = testData[0];
        await homePage.addTodo(testCase.todoTitle);
        await expect(homePage.todoItems.filter({hasText: testCase.todoTitle})).toBeVisible();

        // Clean up
        reader.close();
    });

    test('should compare data across all sources', async () => {
        // Read from all sources
        const jsonReader = new JsonDataReader(JSON_PATH, 'todos');
        const csvReader = new CsvDataReader(CSV_PATH);
        const excelReader = new ExcelDataReader(EXCEL_PATH, 'todos');
        const dbReader = new DatabaseDataReader(DB_PATH, 'todos');

        const [jsonData, csvData, excelData, dbData] = await Promise.all([
            jsonReader.readAll<TodoTestData>(),
            csvReader.readAll<TodoTestData>(),
            excelReader.readAll<TodoTestData>(),
            dbReader.readAll<TodoTestData>(),
        ]);

        console.log('\n=== Data Source Comparison ===');
        console.log(`JSON:     ${jsonData.length} records`);
        console.log(`CSV:      ${csvData.length} records`);
        console.log(`Excel:    ${excelData.length} records`);
        console.log(`Database: ${dbData.length} records`);

        // All sources should have same number of records
        expect(jsonData.length).toBe(csvData.length);
        expect(jsonData.length).toBe(excelData.length);
        expect(jsonData.length).toBe(dbData.length);

        // Verify IDs match across sources
        const jsonIds = jsonData.map((d) => d.id).sort();
        const csvIds = csvData.map((d) => d.id).sort();
        const excelIds = excelData.map((d) => d.id).sort();
        const dbIds = dbData.map((d) => d.id).sort();

        expect(jsonIds).toEqual(csvIds);
        expect(jsonIds).toEqual(excelIds);
        expect(jsonIds).toEqual(dbIds);

        console.log('All data sources contain matching records ✓\n');

        dbReader.close();
    });
});

test.describe('Filtered Data Tests', () => {
    let homePage: HomePage;

    test.beforeEach(async ({page}) => {
        homePage = new HomePage(page);
        await homePage.navigate();
    });

    test('should filter todos by shouldComplete flag', async () => {
        const reader = new JsonDataReader(JSON_PATH, 'todos');

        // Get todos that should be completed
        const completableTodos = await reader.readFiltered<TodoTestData>({shouldComplete: true});

        console.log(`Found ${completableTodos.length} todos that should be completed`);
        expect(completableTodos.length).toBeGreaterThan(0);

        // All should have shouldComplete = true
        for (const todo of completableTodos) {
            expect(todo.shouldComplete).toBe(true);
        }
    });

    test('should get specific test case by ID', async () => {
        const reader = new JsonDataReader(JSON_PATH, 'todos');

        const testCase = await reader.readById<TodoTestData>('TODO-001');

        expect(testCase).not.toBeNull();
        expect(testCase?.id).toBe('TODO-001');
        expect(testCase?.todoTitle).toBe('Buy groceries');

        console.log(`Retrieved test case: ${testCase?.testName}`);
    });
});

