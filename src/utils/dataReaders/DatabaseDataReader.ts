/**
 * @fileoverview Database Data Reader Module
 * @description Reads and queries test data from SQLite databases using better-sqlite3.
 * Automatically converts database query results to consistent JSON format matching
 * the TodoTestData interface.
 * @module utils/dataReaders/DatabaseDataReader
 * @author Vicky
 * @version 1.0.0
 */

import {BaseDataReader} from './BaseDataReader';
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

/**
 * Configuration options for DatabaseDataReader
 *
 * @interface DatabaseDataReaderOptions
 * @description Options to customize database reading behavior
 *
 * @property {string} [arrayDelimiter='|'] - Delimiter for array values stored as strings
 */
interface DatabaseDataReaderOptions {
    arrayDelimiter?: string;
}

/**
 * Database Data Reader Class
 *
 * @class DatabaseDataReader
 * @extends {BaseDataReader}
 *
 * @description
 * DatabaseDataReader reads and queries test data from SQLite databases using the
 * better-sqlite3 library. It provides synchronous, high-performance database access
 * and automatically converts query results to JSON format matching JsonDataReader output.
 *
 * ## SQLite Features:
 * - Synchronous API for simplicity
 * - Prepared statements for security
 * - Transaction support for bulk operations
 * - Connection pooling (single connection cached)
 *
 * ## Database Schema Requirements:
 *
 * ### Expected Table Structure:
 * ```sql
 * CREATE TABLE todos (
 *   id TEXT PRIMARY KEY,
 *   testName TEXT NOT NULL,
 *   todoTitle TEXT NOT NULL,
 *   todoDescription TEXT,
 *   shouldComplete INTEGER DEFAULT 0,  -- 0=false, 1=true
 *   expectedCount INTEGER DEFAULT 1,
 *   tags TEXT,                          -- Pipe-delimited: "smoke|add"
 *   enabled INTEGER DEFAULT 1           -- 0=false, 1=true
 * );
 * ```
 *
 * ### Column Types:
 * - **TEXT columns**: Returned as strings (trimmed)
 * - **INTEGER columns**: Returned as numbers or booleans
 * - **Boolean columns**: `enabled`, `shouldComplete`, `completed`, `active`
 *   - Stored as INTEGER (0/1), returned as boolean
 * - **Array columns**: `tags` (stored as pipe-delimited TEXT, returned as array)
 *
 * ## Key Features:
 * - Lazy connection (connects on first use)
 * - Connection caching for performance
 * - Custom SQL query support with parameters
 * - Table discovery and existence checking
 * - Schema initialization for test setup
 * - Bulk data insertion with transactions
 * - Consistent JSON output format
 *
 * ## JSON Normalization:
 * The reader converts SQLite data to match JSON format:
 * - INTEGER 1/0 for boolean columns → `true`/`false`
 * - TEXT "smoke|add" → `["smoke", "add"]` (array)
 * - NULL → `null`
 *
 * @example
 * // Basic usage
 * const reader = new DatabaseDataReader('./testdata.db', 'todos');
 * const todos = await reader.readAll<TodoTestData>();
 *
 * @example
 * // Custom SQL query
 * const reader = new DatabaseDataReader('./testdata.db', 'todos');
 * const activeTodos = await reader.query<TodoTestData>(
 *   'SELECT * FROM todos WHERE enabled = ?',
 *   [1]
 * );
 *
 * @example
 * // Multiple tables
 * const reader = new DatabaseDataReader('./testdata.db');
 * const tables = reader.getTableNames(); // ['todos', 'users', 'api']
 * const todos = await reader.readTable<TodoTestData>('todos');
 * const users = await reader.readTable<UserTestData>('users');
 *
 * @example
 * // Setup database for tests
 * const reader = new DatabaseDataReader('./test.db', 'todos');
 * reader.initializeSchema(`
 *   CREATE TABLE IF NOT EXISTS todos (
 *     id TEXT PRIMARY KEY,
 *     testName TEXT,
 *     todoTitle TEXT,
 *     enabled INTEGER DEFAULT 1
 *   )
 * `);
 * reader.insertData('todos', testData);
 *
 * @see {@link BaseDataReader} - Parent class with common functionality
 * @see {@link JsonDataReader} - Reference implementation for JSON format
 * @see {@link CsvDataReader} - CSV file implementation
 * @see {@link ExcelDataReader} - Excel file implementation
 */
export class DatabaseDataReader extends BaseDataReader {
    /**
     * Name of the table to read from
     * @private
     * @readonly
     * @type {string}
     * @default 'todos'
     * @description The default table for read operations. Can be overridden
     * using readTable() for accessing other tables.
     */
    private readonly tableName: string;

    /**
     * Database connection instance
     * @private
     * @type {Database.Database | null}
     * @description Cached database connection. Lazily initialized on first use.
     * Should be closed explicitly using close() when done.
     */
    private db: Database.Database | null = null;

    /**
     * Delimiter used for array values stored as strings in the database
     * @private
     * @readonly
     * @type {string}
     * @default '|'
     * @description The character used to separate multiple values within a TEXT column.
     * For example, tags column: "smoke|regression|ui" becomes ["smoke", "regression", "ui"]
     */
    private readonly arrayDelimiter: string;

    /**
     * Creates an instance of DatabaseDataReader
     *
     * @constructor
     * @param {string} dbPath - Path to the SQLite database file
     * @param {string} [tableName='todos'] - Name of the default table to read from
     * @param {DatabaseDataReaderOptions} [options] - Optional configuration options
     * @param {string} [options.arrayDelimiter='|'] - Delimiter for array values
     *
     * @description
     * Initializes the database data reader with the specified database path and table name.
     * The database connection is not established until the first read operation.
     *
     * @example
     * // Read from 'todos' table (default)
     * const reader = new DatabaseDataReader('./testdata.db');
     *
     * @example
     * // Read from specific table
     * const reader = new DatabaseDataReader('./testdata.db', 'users');
     *
     * @example
     * // Custom array delimiter
     * const reader = new DatabaseDataReader('./testdata.db', 'todos', {
     *   arrayDelimiter: ','
     * });
     */
    constructor(dbPath: string, tableName: string = 'todos', options?: DatabaseDataReaderOptions) {
        super(dbPath, 'db');
        this.tableName = tableName;
        this.arrayDelimiter = options?.arrayDelimiter || '|'; // Default pipe delimiter for arrays
    }

    /**
     * Read data from a specific table
     *
     * @template T - The type of data objects to return
     * @param {string} tableName - Name of the table to read from
     * @returns {Promise<T[]>} Promise resolving to array of data objects from the table
     *
     * @description
     * Reads and parses data from a specific table, regardless of the default table
     * specified in the constructor. Useful for databases with multiple data sets.
     *
     * @example
     * const reader = new DatabaseDataReader('./testdata.db');
     * const todos = await reader.readTable<TodoTestData>('todos');
     * const users = await reader.readTable<UserTestData>('users');
     */
    async readTable<T>(tableName: string): Promise<T[]> {
        const db = this.getConnection();
        const rows = db.prepare(`SELECT * FROM ${tableName}`).all();
        return rows.map((row) => this.transformRow(row as Record<string, unknown>)) as T[];
    }

    /**
     * Execute a custom SQL query with optional parameters
     *
     * @template T - The type of data objects to return
     * @param {string} sql - The SQL query to execute
     * @param {unknown[]} [params=[]] - Optional array of query parameters
     * @returns {Promise<T[]>} Promise resolving to array of query results
     *
     * @description
     * Executes a custom SQL SELECT query with parameterized values for security.
     * Results are transformed to JSON format like all other read methods.
     *
     * ## Security:
     * Always use parameterized queries (?) instead of string concatenation
     * to prevent SQL injection attacks.
     *
     * @example
     * // Simple query
     * const todos = await reader.query<TodoTestData>('SELECT * FROM todos WHERE enabled = 1');
     *
     * @example
     * // Parameterized query
     * const todo = await reader.query<TodoTestData>(
     *   'SELECT * FROM todos WHERE id = ?',
     *   ['TODO-001']
     * );
     *
     * @example
     * // Complex query with multiple parameters
     * const results = await reader.query<TodoTestData>(
     *   'SELECT * FROM todos WHERE enabled = ? AND shouldComplete = ?',
     *   [1, 1]
     * );
     */
    async query<T>(sql: string, params: unknown[] = []): Promise<T[]> {
        const db = this.getConnection();
        const stmt = db.prepare(sql);
        const rows = params.length > 0 ? stmt.all(...params) : stmt.all();
        return rows.map((row) => this.transformRow(row as Record<string, unknown>)) as T[];
    }

    /**
     * Get all table names in the database
     *
     * @returns {string[]} Array of table names
     *
     * @description
     * Returns the names of all user-created tables in the database.
     * Excludes SQLite internal tables (sqlite_*).
     *
     * @example
     * const reader = new DatabaseDataReader('./testdata.db');
     * const tables = reader.getTableNames();
     * console.log(tables); // ['todos', 'users', 'api']
     */
    getTableNames(): string[] {
        const db = this.getConnection();
        const rows = db
            .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
            .all() as { name: string }[];
        return rows.map((row) => row.name);
    }

    /**
     * Check if a table exists in the database
     *
     * @param {string} tableName - Name of the table to check
     * @returns {boolean} True if the table exists, false otherwise
     *
     * @description
     * Checks whether a specific table exists in the database.
     * Useful for conditional table creation or validation.
     *
     * @example
     * const reader = new DatabaseDataReader('./testdata.db');
     * if (!reader.tableExists('todos')) {
     *   reader.initializeSchema('CREATE TABLE todos (...)');
     * }
     */
    tableExists(tableName: string): boolean {
        const db = this.getConnection();
        const row = db
            .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name = ?")
            .get(tableName);
        return !!row;
    }

    /**
     * Check if the database is available and can be connected to
     *
     * @returns {Promise<boolean>} Promise resolving to true if available, false otherwise
     *
     * @description
     * Attempts to establish a connection to the database. Returns true if successful,
     * false if the connection fails (e.g., file doesn't exist, permissions issue).
     *
     * @example
     * const reader = new DatabaseDataReader('./testdata.db');
     * if (await reader.isAvailable()) {
     *   const data = await reader.readAll();
     * } else {
     *   console.error('Database not available');
     * }
     */
    async isAvailable(): Promise<boolean> {
        try {
            this.getConnection();
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Close the database connection
     *
     * @returns {void}
     *
     * @description
     * Explicitly closes the database connection and releases resources.
     * Should be called when done with the reader, especially in test teardown.
     *
     * ## Important:
     * Always close the connection when finished to prevent file locks
     * and resource leaks.
     *
     * @example
     * const reader = new DatabaseDataReader('./testdata.db');
     * try {
     *   const data = await reader.readAll();
     *   // Process data...
     * } finally {
     *   reader.close();
     * }
     */
    close(): void {
        if (this.db) {
            this.db.close();
            this.db = null;
            this.logger.info('Database connection closed');
        }
    }

    /**
     * Initialize the database with a SQL schema
     *
     * @param {string} schema - SQL DDL statements to execute (CREATE TABLE, etc.)
     * @returns {void}
     *
     * @description
     * Executes SQL Data Definition Language (DDL) statements to set up the database
     * schema. Useful for test setup and ensuring required tables exist.
     *
     * ## Use Cases:
     * - Creating tables for test data
     * - Setting up indexes
     * - Initializing a fresh test database
     *
     * @example
     * const reader = new DatabaseDataReader('./test.db', 'todos');
     * reader.initializeSchema(`
     *   CREATE TABLE IF NOT EXISTS todos (
     *     id TEXT PRIMARY KEY,
     *     testName TEXT NOT NULL,
     *     todoTitle TEXT NOT NULL,
     *     todoDescription TEXT,
     *     shouldComplete INTEGER DEFAULT 0,
     *     expectedCount INTEGER DEFAULT 1,
     *     tags TEXT,
     *     enabled INTEGER DEFAULT 1
     *   );
     *
     *   CREATE INDEX IF NOT EXISTS idx_todos_enabled ON todos(enabled);
     * `);
     */
    initializeSchema(schema: string): void {
        const db = this.getConnection();
        db.exec(schema);
        this.logger.info('Database schema initialized');
    }

    /**
     * Insert multiple data rows into a table
     *
     * @template T - Type of data objects (must be a record type)
     * @param {string} tableName - Name of the table to insert into
     * @param {T[]} data - Array of data objects to insert
     * @returns {void}
     *
     * @description
     * Bulk inserts data into a table using a transaction for performance and atomicity.
     * Column names are derived from the keys of the first data object.
     *
     * ## Transaction Behavior:
     * - All inserts are wrapped in a single transaction
     * - If any insert fails, all inserts are rolled back
     * - Uses prepared statements for performance and security
     *
     * @example
     * const reader = new DatabaseDataReader('./test.db', 'todos');
     *
     * const testData = [
     *   { id: 'TODO-001', testName: 'Test 1', todoTitle: 'Buy groceries', enabled: 1 },
     *   { id: 'TODO-002', testName: 'Test 2', todoTitle: 'Walk dog', enabled: 1 },
     * ];
     *
     * reader.insertData('todos', testData);
     * console.log('Inserted 2 rows');
     */
    insertData<T extends Record<string, unknown>>(tableName: string, data: T[]): void {
        if (data.length === 0) return;

        const db = this.getConnection();
        const columns = Object.keys(data[0]);
        const placeholders = columns.map(() => '?').join(', ');
        const sql = `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${placeholders})`;

        const insert = db.prepare(sql);
        const insertMany = db.transaction((rows: T[]) => {
            for (const row of rows) {
                insert.run(...columns.map((col) => row[col]));
            }
        });

        insertMany(data);
        this.logger.info(`Inserted ${data.length} rows into ${tableName}`);
    }

    /**
     * Parse data from database and convert to JSON format
     *
     * @protected
     * @template T - The type of data objects to return
     * @returns {Promise<T[]>} Promise resolving to an array of parsed and normalized data objects
     * @throws {Error} If the table doesn't exist or query fails
     *
     * @description
     * Executes a SELECT * query on the configured table and converts each row
     * to a JSON object with proper type conversion.
     *
     * ## Query Process:
     * 1. Get or create database connection
     * 2. Execute SELECT * FROM {tableName}
     * 3. Transform each row using transformRowToJson()
     * 4. Return array of typed objects
     */
    protected async parseData<T>(): Promise<T[]> {
        const db = this.getConnection();

        try {
            const rows = db.prepare(`SELECT * FROM ${this.tableName}`).all();
            const jsonData = rows.map((row) => this.transformRowToJson(row as Record<string, unknown>));
            this.logger.debug(`Converted ${jsonData.length} database rows to JSON format`);
            return jsonData as T[];
        } catch (error) {
            this.logger.error(`Failed to read from table '${this.tableName}': ${error}`);
            throw error;
        }
    }

    /**
     * Get or create the database connection
     *
     * @private
     * @returns {Database.Database} The database connection instance
     *
     * @description
     * Creates a new database connection if one doesn't exist, or returns the cached
     * connection. Automatically creates the directory for the database file if needed.
     *
     * ## Connection Behavior:
     * - Connection is cached after first creation
     * - Directory is created if it doesn't exist
     * - Connection is logged for debugging
     */
    private getConnection(): Database.Database {
        if (!this.db) {
            // Ensure directory exists
            const dir = path.dirname(this.filePath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, {recursive: true});
            }

            this.db = new Database(this.filePath);
            this.logger.info(`Connected to database: ${this.filePath}`);
        }
        return this.db;
    }

    /**
     * Transform a database row to JSON format with proper type conversion
     *
     * @private
     * @param {Record<string, unknown>} row - Raw database row as key-value pairs
     * @returns {Record<string, unknown>} Transformed row with proper JSON types
     *
     * @description
     * Converts a raw database row to a properly typed JSON object. This method ensures
     * that data from SQLite matches the same format as data from JsonDataReader.
     *
     * ## Type Conversion Rules:
     *
     * | Column Type | SQLite Value | JSON Output |
     * |-------------|--------------|-------------|
     * | Array (tags) | "smoke\|add" | `["smoke", "add"]` |
     * | Boolean | 1 | `true` |
     * | Boolean | 0 | `false` |
     * | Number | 42 | `42` |
     * | Null | NULL | `null` |
     * | String | "text" | `"text"` |
     *
     * ## Known Column Types:
     * - **Array columns**: `tags`
     * - **Boolean columns**: `enabled`, `shouldComplete`, `completed`, `active`
     * - **Numeric columns**: `expectedCount`, `count`, `quantity`, `price`, `amount`, `total`
     */
    private transformRowToJson(row: Record<string, unknown>): Record<string, unknown> {
        const jsonObject: Record<string, unknown> = {};

        // Columns that should be converted to arrays (pipe-delimited in database)
        const arrayColumns = ['tags'];

        // Columns that should be numbers
        const numericColumns = ['expectedCount', 'count', 'quantity', 'price', 'amount', 'total'];

        // Columns that should be booleans (SQLite stores as 0/1)
        const booleanColumns = ['enabled', 'shouldComplete', 'completed', 'active'];

        for (const [key, value] of Object.entries(row)) {
            const normalizedKey = key.trim();

            // Handle array columns (convert pipe-delimited strings to arrays)
            if (arrayColumns.includes(normalizedKey)) {
                jsonObject[normalizedKey] = this.convertToArray(value);
                continue;
            }

            // Handle boolean columns (SQLite stores booleans as 0/1)
            if (booleanColumns.includes(normalizedKey)) {
                jsonObject[normalizedKey] = this.convertToBoolean(value);
                continue;
            }

            // Handle numeric columns
            if (numericColumns.includes(normalizedKey)) {
                jsonObject[normalizedKey] = this.convertToNumber(value);
                continue;
            }

            // Handle other values
            if (typeof value === 'string') {
                const trimmedValue = value.trim();
                if (trimmedValue === '' || trimmedValue.toLowerCase() === 'null') {
                    jsonObject[normalizedKey] = null;
                } else {
                    jsonObject[normalizedKey] = trimmedValue;
                }
            } else if (value === null || value === undefined) {
                jsonObject[normalizedKey] = null;
            } else {
                jsonObject[normalizedKey] = value;
            }
        }

        return jsonObject;
    }

    /**
     * Convert a delimited string to an array of strings
     *
     * @private
     * @param {unknown} value - The value to convert (typically a pipe-delimited string)
     * @returns {string[]} Array of trimmed, non-empty strings
     *
     * @description
     * Converts a delimited string stored in a TEXT column into an array of strings.
     * Returns empty array for NULL or empty values.
     */
    private convertToArray(value: unknown): string[] {
        if (Array.isArray(value)) {
            return value.map(String);
        }
        if (typeof value === 'string' && value.trim()) {
            return value.split(this.arrayDelimiter).map((item) => item.trim()).filter(Boolean);
        }
        return [];
    }

    /**
     * Convert a value to boolean (handles SQLite 0/1 storage)
     *
     * @private
     * @param {unknown} value - The value to convert
     * @returns {boolean} The boolean representation of the value
     *
     * @description
     * Converts SQLite INTEGER (0/1) to JavaScript boolean.
     * Also handles string representations for compatibility.
     */
    private convertToBoolean(value: unknown): boolean {
        if (typeof value === 'boolean') {
            return value;
        }
        if (typeof value === 'number') {
            return value === 1;
        }
        if (typeof value === 'string') {
            const lowerValue = value.toLowerCase().trim();
            return lowerValue === 'true' || lowerValue === 'yes' || lowerValue === '1';
        }
        return false;
    }

    /**
     * Convert a value to number
     *
     * @private
     * @param {unknown} value - The value to convert
     * @returns {number} The numeric representation of the value
     *
     * @description
     * Converts various value types to numbers. Returns 0 for invalid or NULL values.
     */
    private convertToNumber(value: unknown): number {
        if (typeof value === 'number') {
            return value;
        }
        if (typeof value === 'string') {
            const num = parseFloat(value.trim());
            return isNaN(num) ? 0 : num;
        }
        return 0;
    }

    /**
     * Legacy transform method for backward compatibility
     *
     * @private
     * @deprecated Use transformRowToJson instead
     * @param {Record<string, unknown>} row - Raw database row
     * @returns {Record<string, unknown>} Transformed row
     */
    private transformRow(row: Record<string, unknown>): Record<string, unknown> {
        return this.transformRowToJson(row);
    }
}

export default DatabaseDataReader;

