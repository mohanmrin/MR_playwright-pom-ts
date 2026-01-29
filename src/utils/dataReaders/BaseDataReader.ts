/**
 * @fileoverview Base Data Reader Module
 * @description Provides the abstract base class for all data readers in the framework.
 * This module implements the Template Method pattern, defining the skeleton of the
 * data reading algorithm while allowing subclasses to implement specific parsing logic.
 * @module utils/dataReaders/BaseDataReader
 * @author Vicky
 * @version 1.0.0
 */

import type {DataSourceType, IDataReader} from '../../types';
import {Logger} from '../logger';
import fs from 'fs';

/**
 * Abstract Base Data Reader Class
 *
 * @abstract
 * @class BaseDataReader
 * @implements {IDataReader}
 *
 * @description
 * BaseDataReader is the abstract foundation for all data reader implementations in the framework.
 * It provides common functionality for reading, caching, filtering, and managing test data
 * from various sources (JSON, CSV, Excel, Database).
 *
 * This class implements the Template Method design pattern where:
 * - The `readAll()` method defines the algorithm skeleton
 * - The `parseData()` abstract method is implemented by subclasses for source-specific parsing
 *
 * ## Key Features:
 * - **Caching**: Automatically caches data after first read to improve performance
 * - **Filtering**: Provides methods to filter data by ID, custom criteria, or enabled status
 * - **Logging**: Integrated logging for debugging and monitoring
 * - **Type Safety**: Full TypeScript generic support for type-safe data access
 *
 * ## Design Pattern:
 * Template Method Pattern - Defines the skeleton of an algorithm in a method,
 * deferring some steps to subclasses.
 *
 * @example
 * // Creating a custom data reader by extending BaseDataReader
 * class CustomDataReader extends BaseDataReader {
 *   constructor(filePath: string) {
 *     super(filePath, 'json');
 *   }
 *
 *   protected async parseData<T>(): Promise<T[]> {
 *     // Custom parsing logic here
 *     const content = await fs.readFile(this.filePath, 'utf-8');
 *     return JSON.parse(content);
 *   }
 * }
 *
 * @example
 * // Using a data reader instance
 * const reader = new JsonDataReader('./testdata.json');
 * const allData = await reader.readAll<TodoTestData>();
 * const enabledData = await reader.readEnabled<TodoTestData>();
 * const specificItem = await reader.readById<TodoTestData>('TODO-001');
 *
 * @see {@link JsonDataReader} - JSON file implementation
 * @see {@link CsvDataReader} - CSV file implementation
 * @see {@link ExcelDataReader} - Excel file implementation
 * @see {@link DatabaseDataReader} - SQLite database implementation
 * @see {@link IDataReader} - Interface definition
 */
export abstract class BaseDataReader implements IDataReader {
    /**
     * Logger instance for this data reader
     * @protected
     * @readonly
     * @type {Logger}
     * @description Used for logging debug, info, warning, and error messages.
     * The logger name is automatically set based on the source type (e.g., "JSONDataReader").
     */
    protected readonly logger: Logger;

    /**
     * Path to the data source file
     * @protected
     * @readonly
     * @type {string}
     * @description Absolute or relative path to the data file (JSON, CSV, Excel) or database.
     * For database sources, this is the path to the SQLite database file.
     */
    protected readonly filePath: string;

    /**
     * Type of data source
     * @protected
     * @readonly
     * @type {DataSourceType}
     * @description Indicates the type of data source: 'json', 'csv', 'excel', or 'db'.
     * Used for logging and determining source-specific behavior.
     */
    protected readonly sourceType: DataSourceType;

    /**
     * Cached data from the source
     * @protected
     * @type {unknown[] | null}
     * @description Stores the parsed data after the first read to avoid repeated file I/O.
     * Set to null initially and after calling clearCache().
     * The cache is populated on the first call to readAll().
     */
    protected cachedData: unknown[] | null = null;

    /**
     * Creates an instance of BaseDataReader
     *
     * @constructor
     * @param {string} filePath - Path to the data source file or database
     * @param {DataSourceType} sourceType - Type of the data source ('json', 'csv', 'excel', 'db')
     *
     * @description
     * Initializes the base data reader with the specified file path and source type.
     * Creates a logger instance with a name derived from the source type.
     *
     * @example
     * // Called by subclass constructors
     * class JsonDataReader extends BaseDataReader {
     *   constructor(filePath: string) {
     *     super(filePath, 'json'); // Calls BaseDataReader constructor
     *   }
     * }
     */
    constructor(filePath: string, sourceType: DataSourceType) {
        this.filePath = filePath;
        this.sourceType = sourceType;
        this.logger = new Logger(`${sourceType.toUpperCase()}DataReader`);
    }

    /**
     * Read all data from the source
     *
     * @template T - The type of data objects to return
     * @returns {Promise<T[]>} Promise resolving to an array of all data objects
     * @throws {Error} If data cannot be read or parsed from the source
     *
     * @description
     * Reads and returns all data from the configured source. This method implements
     * caching to improve performance on subsequent calls.
     *
     * ## Behavior:
     * 1. If data is cached, returns cached data immediately
     * 2. If not cached, calls parseData() to read from source
     * 3. Caches the result for future calls
     * 4. Logs the operation for debugging
     *
     * ## Caching:
     * - Data is cached after the first successful read
     * - Use clearCache() to force a fresh read
     * - Cache persists for the lifetime of the reader instance
     *
     * @example
     * const reader = new JsonDataReader('./testdata.json', 'todos');
     * const allTodos = await reader.readAll<TodoTestData>();
     * console.log(`Loaded ${allTodos.length} todos`);
     *
     * @example
     * // Reading with custom type
     * interface UserData { id: string; name: string; email: string; }
     * const users = await reader.readAll<UserData>();
     */
    async readAll<T>(): Promise<T[]> {
        try {
            if (this.cachedData) {
                this.logger.debug('Returning cached data');
                return this.cachedData as T[];
            }

            this.logger.info(`Reading data from: ${this.filePath}`);
            const data = await this.parseData<T>();
            this.cachedData = data;
            this.logger.info(`Loaded ${data.length} records from ${this.sourceType}`);
            return data;
        } catch (error) {
            this.logger.error(`Failed to read data: ${error}`);
            throw error;
        }
    }

    /**
     * Read a single data item by its ID
     *
     * @template T - The type of data object (must have an 'id' property)
     * @param {string} id - The unique identifier of the item to find
     * @returns {Promise<T | null>} Promise resolving to the found item or null if not found
     *
     * @description
     * Searches for and returns a single data item matching the specified ID.
     * Returns null if no item with the given ID exists.
     *
     * ## Use Cases:
     * - Retrieving a specific test case by ID
     * - Looking up configuration by identifier
     * - Fetching a single record for detailed testing
     *
     * @example
     * const reader = new JsonDataReader('./testdata.json', 'todos');
     * const todo = await reader.readById<TodoTestData>('TODO-001');
     * if (todo) {
     *   console.log(`Found: ${todo.testName}`);
     * } else {
     *   console.log('Todo not found');
     * }
     */
    async readById<T extends { id: string }>(id: string): Promise<T | null> {
        const allData = await this.readAll<T>();
        return allData.find((item) => item.id === id) || null;
    }

    /**
     * Read data filtered by custom criteria
     *
     * @template T - The type of data objects to return
     * @param {Partial<T>} filter - Object containing key-value pairs to filter by
     * @returns {Promise<T[]>} Promise resolving to an array of matching data objects
     *
     * @description
     * Filters and returns data items that match ALL specified filter criteria.
     * Uses exact equality matching for all filter properties.
     *
     * ## Filter Behavior:
     * - All filter conditions must match (AND logic)
     * - Uses strict equality (===) for comparison
     * - Empty filter returns all data
     * - Non-existent properties are treated as non-matching
     *
     * @example
     * // Filter todos that should be completed
     * const completableTodos = await reader.readFiltered<TodoTestData>({
     *   shouldComplete: true
     * });
     *
     * @example
     * // Filter by multiple criteria
     * const specificTodos = await reader.readFiltered<TodoTestData>({
     *   shouldComplete: true,
     *   enabled: true
     * });
     */
    async readFiltered<T>(filter: Partial<T>): Promise<T[]> {
        const allData = await this.readAll<T>();
        return allData.filter((item) => {
            return Object.entries(filter).every(([key, value]) => {
                return (item as Record<string, unknown>)[key] === value;
            });
        });
    }

    /**
     * Read only enabled test data
     *
     * @template T - The type of data objects (must have optional 'enabled' property)
     * @returns {Promise<T[]>} Promise resolving to an array of enabled data objects
     *
     * @description
     * Filters and returns only data items where `enabled` is not explicitly set to false.
     * This is the primary method for getting executable test cases.
     *
     * ## Enabled Logic:
     * - `enabled: true` → Included ✓
     * - `enabled: undefined` → Included ✓ (defaults to enabled)
     * - `enabled: false` → Excluded ✗
     *
     * ## Use Cases:
     * - Loading only active test cases for execution
     * - Skipping temporarily disabled tests
     * - Running subset of tests without modifying test files
     *
     * @example
     * const reader = new JsonDataReader('./testdata.json', 'todos');
     * const enabledTodos = await reader.readEnabled<TodoTestData>();
     * console.log(`Running ${enabledTodos.length} enabled test cases`);
     *
     * @example
     * // In test setup
     * test.beforeAll(async () => {
     *   testData = await reader.readEnabled<TodoTestData>();
     * });
     */
    async readEnabled<T extends { enabled?: boolean }>(): Promise<T[]> {
        const allData = await this.readAll<T>();
        return allData.filter((item) => item.enabled !== false);
    }

    /**
     * Check if the data source is available
     *
     * @returns {Promise<boolean>} Promise resolving to true if source is available, false otherwise
     *
     * @description
     * Checks whether the data source file exists and is accessible.
     * For database sources, availability checking is delegated to the subclass.
     *
     * ## Checks Performed:
     * - For file sources (JSON, CSV, Excel): Verifies file exists on filesystem
     * - For database sources: Returns true (detailed check in DatabaseDataReader)
     *
     * @example
     * const reader = new JsonDataReader('./testdata.json');
     * if (await reader.isAvailable()) {
     *   const data = await reader.readAll();
     * } else {
     *   console.error('Data source not available');
     * }
     */
    async isAvailable(): Promise<boolean> {
        try {
            if (this.sourceType === 'db') {
                // Database availability check is handled by subclass
                return true;
            }
            return fs.existsSync(this.filePath);
        } catch {
            return false;
        }
    }

    /**
     * Clear the cached data
     *
     * @returns {void}
     *
     * @description
     * Clears the internal data cache, forcing the next read operation to
     * fetch fresh data from the source.
     *
     * ## When to Use:
     * - After modifying the source data file
     * - When you need to ensure fresh data
     * - In test teardown to free memory
     * - When switching between data sets
     *
     * @example
     * const reader = new JsonDataReader('./testdata.json');
     * await reader.readAll(); // Reads from file and caches
     * await reader.readAll(); // Returns cached data
     * reader.clearCache();
     * await reader.readAll(); // Reads from file again
     */
    clearCache(): void {
        this.cachedData = null;
        this.logger.debug('Cache cleared');
    }

    /**
     * Get the file path of the data source
     *
     * @returns {string} The file path configured for this reader
     *
     * @description
     * Returns the path to the data source file or database that was
     * specified when creating this reader instance.
     *
     * @example
     * const reader = new JsonDataReader('./testdata.json');
     * console.log(reader.getFilePath()); // './testdata.json'
     */
    getFilePath(): string {
        return this.filePath;
    }

    /**
     * Get the source type of this reader
     *
     * @returns {DataSourceType} The source type ('json', 'csv', 'excel', or 'db')
     *
     * @description
     * Returns the type of data source this reader handles.
     * Useful for logging, debugging, and conditional logic.
     *
     * @example
     * const reader = new CsvDataReader('./testdata.csv');
     * console.log(reader.getSourceType()); // 'csv'
     */
    getSourceType(): DataSourceType {
        return this.sourceType;
    }

    /**
     * Abstract method to parse data from the source
     *
     * @abstract
     * @protected
     * @template T - The type of data objects to return
     * @returns {Promise<T[]>} Promise resolving to an array of parsed data objects
     *
     * @description
     * This abstract method must be implemented by all subclasses to provide
     * source-specific parsing logic. The method should:
     * 1. Read raw data from the source (file, database, etc.)
     * 2. Parse the raw data into structured objects
     * 3. Transform data to consistent JSON format (type conversion, array parsing)
     * 4. Return an array of typed objects
     *
     * ## Implementation Requirements:
     * - Must handle source-specific data formats
     * - Must convert data types appropriately (strings to booleans, numbers, arrays)
     * - Should throw descriptive errors on parsing failures
     * - Should use transformRowToJson() for consistent JSON normalization
     *
     * @example
     * // Example implementation in JsonDataReader
     * protected async parseData<T>(): Promise<T[]> {
     *   const fileContent = await fs.readFile(this.filePath, 'utf-8');
     *   const jsonData = JSON.parse(fileContent);
     *   return Array.isArray(jsonData) ? jsonData : [jsonData];
     * }
     */
    protected abstract parseData<T>(): Promise<T[]>;
}

export default BaseDataReader;

