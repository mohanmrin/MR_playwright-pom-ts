/**
 * @fileoverview Data Provider Module
 * @description Factory class that provides unified access to test data from multiple sources.
 * Implements the Singleton and Factory patterns to dynamically select the appropriate
 * data reader based on configuration.
 * @module utils/dataProvider
 * @author Vicky
 * @version 1.0.0
 */

import type {DataProviderResult, DataSourceType, IDataReader, TodoTestData} from '../types';
import {type DataSourceConfig, getDataSourceConfig} from '../config/dataSource.config';
import {CsvDataReader, DatabaseDataReader, ExcelDataReader, JsonDataReader} from './dataReaders';
import {Logger} from './logger';

/**
 * Data Provider Class
 *
 * @class DataProvider
 *
 * @description
 * DataProvider is a singleton factory class that provides unified access to test data
 * from multiple sources (JSON, CSV, Excel, SQLite). It abstracts the complexity of
 * working with different data formats and provides a consistent API regardless of
 * the underlying data source.
 *
 * ## Design Patterns:
 * - **Singleton Pattern**: Ensures a single instance manages all data access
 * - **Factory Pattern**: Creates appropriate data readers based on configuration
 * - **Strategy Pattern**: Swaps data reading strategies at runtime
 *
 * ## Supported Data Sources:
 * | Type | Reader | File Extension | Configuration |
 * |------|--------|----------------|---------------|
 * | `json` | JsonDataReader | `.json` | `DATA_SOURCE_JSON_PATH` |
 * | `csv` | CsvDataReader | `.csv` | `DATA_SOURCE_CSV_PATH` |
 * | `excel` | ExcelDataReader | `.xlsx`, `.xls` | `DATA_SOURCE_EXCEL_PATH` |
 * | `db` | DatabaseDataReader | `.db`, `.sqlite` | `DATA_SOURCE_DB_PATH` |
 *
 * ## Configuration:
 * The data source is configured via environment variables:
 * - `DATA_SOURCE_TYPE`: Primary data source type ('json', 'csv', 'excel', 'db')
 * - `DATA_SOURCE_JSON_PATH`: Path to JSON file
 * - `DATA_SOURCE_CSV_PATH`: Path to CSV file
 * - `DATA_SOURCE_EXCEL_PATH`: Path to Excel file
 * - `DATA_SOURCE_DB_PATH`: Path to SQLite database
 * - `DATA_SOURCE_SHEET`: Sheet/table name for Excel/DB
 *
 * ## Key Features:
 * - Unified API for all data sources
 * - Automatic data reader selection
 * - Runtime source switching
 * - Consistent JSON output format
 * - Filtering and querying support
 * - Source availability checking
 *
 * @example
 * // Basic usage with singleton
 * const provider = DataProvider.getInstance();
 * const result = await provider.getTestData<TodoTestData>();
 * console.log(`Loaded ${result.totalCount} test cases from ${result.source}`);
 *
 * @example
 * // Get enabled test data only
 * const provider = DataProvider.getInstance();
 * const enabledTests = await provider.getEnabledTestData<TodoTestData>();
 *
 * @example
 * // Get specific test by ID
 * const provider = DataProvider.getInstance();
 * const testCase = await provider.getTestDataById<TodoTestData>('TODO-001');
 *
 * @example
 * // Filter test data
 * const provider = DataProvider.getInstance();
 * const smokeTests = await provider.getFilteredTestData<TodoTestData>({
 *   tags: ['smoke']
 * });
 *
 * @example
 * // Override source type temporarily
 * const provider = DataProvider.forSource('csv');
 * const csvData = await provider.getTestData<TodoTestData>();
 *
 * @see {@link JsonDataReader} - JSON file data reader
 * @see {@link CsvDataReader} - CSV file data reader
 * @see {@link ExcelDataReader} - Excel file data reader
 * @see {@link DatabaseDataReader} - SQLite database data reader
 * @see {@link DataSourceConfig} - Configuration interface
 */
export class DataProvider {
    /**
     * Singleton instance of DataProvider
     * @private
     * @static
     * @type {DataProvider}
     * @description Stores the single instance of DataProvider for the application lifecycle.
     */
    private static instance: DataProvider;

    /**
     * Logger instance for this class
     * @private
     * @readonly
     * @type {Logger}
     * @description Used to log data loading operations and errors.
     */
    private readonly logger: Logger;

    /**
     * Data source configuration
     * @private
     * @readonly
     * @type {DataSourceConfig}
     * @description Contains paths and settings for all data sources.
     */
    private readonly config: DataSourceConfig;

    /**
     * Private constructor for singleton pattern
     *
     * @private
     * @constructor
     *
     * @description
     * Initializes the DataProvider with configuration from environment variables.
     * Private to enforce singleton pattern - use getInstance() instead.
     */
    private constructor() {
        this.logger = new Logger('DataProvider');
        this.config = getDataSourceConfig();
        this.logger.info(`Data source configured: ${this.config.type}`);
    }

    /**
     * Get the singleton instance of DataProvider
     *
     * @static
     * @returns {DataProvider} The singleton DataProvider instance
     *
     * @description
     * Returns the existing DataProvider instance or creates a new one if it doesn't exist.
     * This ensures all data access goes through a single, consistent provider.
     *
     * @example
     * const provider = DataProvider.getInstance();
     * const data = await provider.getTestData<TodoTestData>();
     */
    static getInstance(): DataProvider {
        if (!DataProvider.instance) {
            DataProvider.instance = new DataProvider();
        }
        return DataProvider.instance;
    }

    /**
     * Create a DataProvider configured for a specific source type
     *
     * @static
     * @param {DataSourceType} sourceType - The source type to use
     * @returns {DataProvider} The DataProvider instance configured for the source
     *
     * @description
     * Returns the singleton DataProvider with its source type temporarily overridden.
     * Useful for testing with different data sources without changing environment variables.
     *
     * ## Warning:
     * This modifies the singleton's configuration, affecting all subsequent calls.
     * Use with caution in parallel test execution.
     *
     * @example
     * // Use CSV instead of configured source
     * const provider = DataProvider.forSource('csv');
     * const csvData = await provider.getTestData<TodoTestData>();
     *
     * // Switch to Excel
     * const excelProvider = DataProvider.forSource('excel');
     * const excelData = await excelProvider.getTestData<TodoTestData>();
     */
    static forSource(sourceType: DataSourceType): DataProvider {
        const provider = DataProvider.getInstance();
        // Override the type temporarily
        (provider.config as { type: DataSourceType }).type = sourceType;
        return provider;
    }

    /**
     * Get test data from the configured source with metadata
     *
     * @template T - The type of test data objects
     * @param {DataSourceType} [sourceType] - Optional source type override
     * @returns {Promise<DataProviderResult<T>>} Promise resolving to data with metadata
     *
     * @description
     * Loads all test data from the configured (or specified) source and returns
     * it along with metadata about the load operation.
     *
     * ## Return Object (DataProviderResult):
     * - `data`: Array of all test data objects
     * - `source`: The data source type used
     * - `filePath`: Path to the data file
     * - `loadedAt`: Timestamp when data was loaded
     * - `totalCount`: Total number of records
     * - `enabledCount`: Number of enabled records
     *
     * @example
     * const provider = DataProvider.getInstance();
     * const result = await provider.getTestData<TodoTestData>();
     *
     * console.log(`Source: ${result.source}`);
     * console.log(`File: ${result.filePath}`);
     * console.log(`Total: ${result.totalCount}, Enabled: ${result.enabledCount}`);
     * console.log(`Loaded at: ${result.loadedAt}`);
     *
     * for (const testCase of result.data) {
     *   console.log(`- ${testCase.id}: ${testCase.testName}`);
     * }
     */
    async getTestData<T>(sourceType?: DataSourceType): Promise<DataProviderResult<T>> {
        const type = sourceType || this.config.type;
        const reader = this.getReader(type);
        const filePath = this.getFilePath(type);

        this.logger.info(`Loading test data from ${type}: ${filePath}`);

        const allData = await reader.readAll<T>();
        const enabledData = await reader.readEnabled<T & { enabled?: boolean }>();

        return {
            data: allData,
            source: type,
            filePath,
            loadedAt: new Date(),
            totalCount: allData.length,
            enabledCount: enabledData.length,
        };
    }

    /**
     * Get only enabled test data
     *
     * @template T - The type of test data objects (must have optional enabled property)
     * @param {DataSourceType} [sourceType] - Optional source type override
     * @returns {Promise<T[]>} Promise resolving to array of enabled test data
     *
     * @description
     * Loads test data and filters to return only records where `enabled !== false`.
     * Records without an `enabled` property are included (default enabled).
     *
     * @example
     * const provider = DataProvider.getInstance();
     * const enabledTests = await provider.getEnabledTestData<TodoTestData>();
     * console.log(`Running ${enabledTests.length} enabled tests`);
     */
    async getEnabledTestData<T extends { enabled?: boolean }>(sourceType?: DataSourceType): Promise<T[]> {
        const reader = this.getReader(sourceType);
        return reader.readEnabled<T>();
    }

    /**
     * Get a specific test case by ID
     *
     * @template T - The type of test data objects (must have id property)
     * @param {string} id - The unique identifier of the test case
     * @param {DataSourceType} [sourceType] - Optional source type override
     * @returns {Promise<T | null>} Promise resolving to the test case or null if not found
     *
     * @description
     * Finds and returns a single test case by its unique identifier.
     * Returns null if no matching record is found.
     *
     * @example
     * const provider = DataProvider.getInstance();
     * const testCase = await provider.getTestDataById<TodoTestData>('TODO-001');
     *
     * if (testCase) {
     *   console.log(`Found: ${testCase.testName}`);
     * } else {
     *   console.log('Test case not found');
     * }
     */
    async getTestDataById<T extends { id: string }>(id: string, sourceType?: DataSourceType): Promise<T | null> {
        const reader = this.getReader(sourceType);
        return reader.readById<T>(id);
    }

    /**
     * Get filtered test data matching specified criteria
     *
     * @template T - The type of test data objects
     * @param {Partial<T>} filter - Object with properties to match
     * @param {DataSourceType} [sourceType] - Optional source type override
     * @returns {Promise<T[]>} Promise resolving to array of matching test data
     *
     * @description
     * Filters test data to return only records matching all specified filter properties.
     * Uses partial matching - only specified properties are checked.
     *
     * @example
     * const provider = DataProvider.getInstance();
     *
     * // Filter by shouldComplete
     * const completeTodos = await provider.getFilteredTestData<TodoTestData>({
     *   shouldComplete: true
     * });
     *
     * // Multiple filter criteria
     * const enabledCompleteTodos = await provider.getFilteredTestData<TodoTestData>({
     *   shouldComplete: true,
     *   enabled: true
     * });
     */
    async getFilteredTestData<T>(filter: Partial<T>, sourceType?: DataSourceType): Promise<T[]> {
        const reader = this.getReader(sourceType);
        return reader.readFiltered<T>(filter);
    }

    /**
     * Get the current data source configuration
     *
     * @returns {DataSourceConfig} The current configuration object
     *
     * @description
     * Returns the complete configuration object containing all data source paths
     * and settings. Useful for debugging or display purposes.
     *
     * @example
     * const provider = DataProvider.getInstance();
     * const config = provider.getConfig();
     * console.log(`JSON path: ${config.jsonPath}`);
     * console.log(`Current type: ${config.type}`);
     */
    getConfig(): DataSourceConfig {
        return this.config;
    }

    /**
     * Get the current data source type
     *
     * @returns {DataSourceType} The current data source type
     *
     * @description
     * Returns the currently configured data source type.
     * This is the type that will be used when no override is specified.
     *
     * @example
     * const provider = DataProvider.getInstance();
     * console.log(`Using data source: ${provider.getCurrentSourceType()}`);
     */
    getCurrentSourceType(): DataSourceType {
        return this.config.type;
    }

    /**
     * Check if a data source is available
     *
     * @param {DataSourceType} [sourceType] - Optional source type to check
     * @returns {Promise<boolean>} Promise resolving to true if available
     *
     * @description
     * Checks whether the specified (or configured) data source is accessible.
     * For file-based sources, checks if the file exists. For databases,
     * checks if the connection can be established.
     *
     * @example
     * const provider = DataProvider.getInstance();
     *
     * if (await provider.isSourceAvailable('csv')) {
     *   const data = await provider.getTestData('csv');
     * } else {
     *   console.log('CSV data source not available');
     * }
     */
    async isSourceAvailable(sourceType?: DataSourceType): Promise<boolean> {
        const reader = this.getReader(sourceType);
        return reader.isAvailable();
    }

    /**
     * Get the appropriate data reader based on source type
     *
     * @private
     * @param {DataSourceType} [sourceType] - Optional source type override
     * @returns {IDataReader} The appropriate data reader instance
     *
     * @description
     * Factory method that creates the correct data reader based on the configured
     * or specified source type. Falls back to JSON reader for unknown types.
     *
     * ## Reader Selection:
     * - `json` → JsonDataReader
     * - `csv` → CsvDataReader
     * - `excel` → ExcelDataReader
     * - `db` → DatabaseDataReader
     * - unknown → JsonDataReader (with warning)
     */
    private getReader(sourceType?: DataSourceType): IDataReader {
        const type = sourceType || this.config.type;

        switch (type) {
            case 'json':
                return new JsonDataReader(this.config.jsonPath, this.config.sheetName);
            case 'csv':
                return new CsvDataReader(this.config.csvPath);
            case 'excel':
                return new ExcelDataReader(this.config.excelPath, this.config.sheetName);
            case 'db':
                return new DatabaseDataReader(this.config.dbPath, this.config.sheetName);
            default:
                this.logger.warn(`Unknown data source type: ${type}, falling back to JSON`);
                return new JsonDataReader(this.config.jsonPath);
        }
    }

    /**
     * Get the file path for a source type
     *
     * @private
     * @param {DataSourceType} sourceType - The data source type
     * @returns {string} The configured file path for the source type
     *
     * @description
     * Returns the configured file path for the specified data source type.
     * Used internally for logging and metadata.
     */
    private getFilePath(sourceType: DataSourceType): string {
        switch (sourceType) {
            case 'json':
                return this.config.jsonPath;
            case 'csv':
                return this.config.csvPath;
            case 'excel':
                return this.config.excelPath;
            case 'db':
                return this.config.dbPath;
            default:
                return this.config.jsonPath;
        }
    }
}

// ============================================================================
// Convenience Functions
// ============================================================================

/**
 * Get only enabled todo test data from the configured source
 *
 * @async
 * @function getEnabledTodoTestData
 * @param {DataSourceType} [sourceType] - Optional source type override
 * @returns {Promise<TodoTestData[]>} Promise resolving to array of enabled TodoTestData
 *
 * @description
 * Convenience function to load only enabled todo test data from the configured source.
 * Filters out any test cases where `enabled === false`.
 *
 * @example
 * import { getEnabledTodoTestData } from './utils/dataProvider';
 *
 * test.describe('Todo Tests', () => {
 *   let testData: TodoTestData[];
 *
 *   test.beforeAll(async () => {
 *     // Only load enabled test cases
 *     testData = await getEnabledTodoTestData();
 *     console.log(`Running ${testData.length} enabled test cases`);
 *   });
 *
 *   for (const todo of testData) {
 *     test(`${todo.id}: ${todo.testName}`, async ({ page }) => {
 *       // Test implementation...
 *     });
 *   }
 * });
 *
 * @see {@link DataProvider.getEnabledTestData} - Underlying method
 */
export async function getEnabledTodoTestData(sourceType?: DataSourceType): Promise<TodoTestData[]> {
    const provider = DataProvider.getInstance();
    return provider.getEnabledTestData<TodoTestData>(sourceType);
}

export default DataProvider;

