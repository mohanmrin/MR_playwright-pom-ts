/**
 * @fileoverview Utilities Index - Central Export for All Utility Modules
 * @description Central export for all utility modules including Logger, FileHelper, NetworkHelper,
 * TestData, DataProvider, data readers, and Allure reporting utilities.
 * @module utils/index
 * @author Vicky
 * @version 1.0.0
 *
 * @example
 * import { Logger, TestDataManager, fileHelper, networkHelper, DataProvider } from './utils';
 * import { allureScreenshot, allureStep, attachScreenshotOnFailure } from './utils';
 */

export {Logger} from './logger';
export {TestDataManager} from './testData';
// NOTE: Tests import helpers directly from their modules (e.g. '../utils/fileHelper').
// Keep this index focused on commonly-imported utilities; avoid re-exporting unused namespaces.

// Allure reporting exports
export * from './allureHelper';

// Data-driven testing exports
export {DataProvider, getEnabledTodoTestData} from './DataProvider';
export * from './dataReaders';
