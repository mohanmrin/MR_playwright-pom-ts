/**
 * @fileoverview Seed Data Script for Creating Test Data Files
 * @description Creates Excel file and SQLite database with test data.
 * Run with: `npx ts-node src/data/seedData.ts`
 * @module data/seedData
 * @author Vicky
 * @version 1.0.0
 *
 * @example
 * // Run from command line
 * npx ts-node src/data/seedData.ts
 *
 * @example
 * // Or use npm script
 * npm run seed:data
 */

import * as XLSX from 'xlsx';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

/**
 * Directory containing data files
 * @constant
 * @type {string}
 */
const DATA_DIR = __dirname;

/**
 * Test data for todos
 * @constant
 * @type {Array<Object>}
 * @description Array of todo test cases with various scenarios.
 */
const todoData = [
    {
        id: 'TODO-001',
        testName: 'Add simple todo',
        todoTitle: 'Buy groceries',
        todoDescription: 'Get milk, eggs, and bread',
        shouldComplete: false,
        expectedCount: 1,
        tags: 'smoke|add',
        enabled: true,
    },
    {
        id: 'TODO-002',
        testName: 'Add and complete todo',
        todoTitle: 'Walk the dog',
        todoDescription: 'Take Rex for a 30-minute walk',
        shouldComplete: true,
        expectedCount: 1,
        tags: 'smoke|complete',
        enabled: true,
    },
    {
        id: 'TODO-003',
        testName: 'Add todo with special characters',
        todoTitle: "Fix bug #123 - User's profile page",
        todoDescription: 'Fix the apostrophe and hash issues',
        shouldComplete: false,
        expectedCount: 1,
        tags: 'regression|special-chars',
        enabled: true,
    },
    {
        id: 'TODO-004',
        testName: 'Add long todo title',
        todoTitle: 'This is a very long todo item that tests the maximum length',
        todoDescription: 'Testing long text handling',
        shouldComplete: false,
        expectedCount: 1,
        tags: 'regression|ui',
        enabled: true,
    },
    {
        id: 'TODO-005',
        testName: 'Add todo with numbers',
        todoTitle: 'Pay $500 electric bill by 15th',
        todoDescription: 'Monthly utility payment',
        shouldComplete: true,
        expectedCount: 1,
        tags: 'smoke',
        enabled: true,
    },
    {
        id: 'TODO-006',
        testName: 'Add disabled test (should be skipped)',
        todoTitle: 'This should not run',
        todoDescription: 'Disabled test case',
        shouldComplete: false,
        expectedCount: 0,
        tags: 'disabled',
        enabled: false,
    },
    {
        id: 'TODO-007',
        testName: 'Add todo with emoji',
        todoTitle: 'Celebrate project launch',
        todoDescription: 'Party time!',
        shouldComplete: true,
        expectedCount: 1,
        tags: 'regression|unicode',
        enabled: true,
    },
];

/**
 * Create Excel file with test data
 *
 * @function createExcelFile
 * @returns {void}
 *
 * @description
 * Creates an Excel file (testdata.xlsx) with todo test data.
 * Boolean values are converted to strings ('true'/'false') for Excel compatibility.
 *
 * @example
 * createExcelFile();
 * // Creates: src/data/testdata.xlsx
 */
function createExcelFile(): void {
    console.log('Creating Excel file...');

    const workbook = XLSX.utils.book_new();

    // Convert boolean to string for Excel
    const excelData = todoData.map((row) => ({
        ...row,
        shouldComplete: row.shouldComplete ? 'true' : 'false',
        enabled: row.enabled ? 'true' : 'false',
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'todos');

    const excelPath = path.join(DATA_DIR, 'testdata.xlsx');
    XLSX.writeFile(workbook, excelPath);

    console.log(`Excel file created: ${excelPath}`);
}

/**
 * Create SQLite database with test data
 *
 * @function createDatabase
 * @returns {void}
 *
 * @description
 * Creates a SQLite database (testdata.db) with todo test data.
 * Boolean values are converted to integers (0/1) for SQLite compatibility.
 * If the database already exists, it is deleted and recreated.
 *
 * @example
 * createDatabase();
 * // Creates: src/data/testdata.db
 */
function createDatabase(): void {
    console.log('Creating SQLite database...');

    const dbPath = path.join(DATA_DIR, 'testdata.db');

    // Remove existing database
    if (fs.existsSync(dbPath)) {
        fs.unlinkSync(dbPath);
    }

    const db = new Database(dbPath);

    // Create todos table
    db.exec(`
    CREATE TABLE IF NOT EXISTS todos (
      id TEXT PRIMARY KEY,
      testName TEXT NOT NULL,
      todoTitle TEXT NOT NULL,
      todoDescription TEXT,
      shouldComplete INTEGER DEFAULT 0,
      expectedCount INTEGER DEFAULT 1,
      tags TEXT,
      enabled INTEGER DEFAULT 1
    )
  `);

    // Insert data
    const insert = db.prepare(`
    INSERT INTO todos (id, testName, todoTitle, todoDescription, shouldComplete, expectedCount, tags, enabled)
    VALUES (@id, @testName, @todoTitle, @todoDescription, @shouldComplete, @expectedCount, @tags, @enabled)
  `);

    const insertMany = db.transaction((rows: typeof todoData) => {
        for (const row of rows) {
            insert.run({
                ...row,
                shouldComplete: row.shouldComplete ? 1 : 0,
                enabled: row.enabled ? 1 : 0,
            });
        }
    });

    insertMany(todoData);

    db.close();
    console.log(`SQLite database created: ${dbPath}`);
}

// Run seed
console.log('=== Seeding Test Data ===\n');
createExcelFile();
createDatabase();
console.log('\n=== Seed Complete ===');

