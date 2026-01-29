/**
 * @fileoverview CSV Data Reader Module
 * @description Reads and parses test data from CSV files using PapaParse library.
 * Automatically converts CSV data to consistent JSON format matching the TodoTestData interface.
 * @module utils/dataReaders/CsvDataReader
 * @author Vicky
 * @version 1.0.0
 */

import {BaseDataReader} from './BaseDataReader';
import fs from 'fs/promises';
import Papa from 'papaparse';

/**
 * Configuration options for CsvDataReader
 *
 * @interface CsvDataReaderOptions
 * @description Options to customize CSV parsing behavior
 *
 * @property {string} [delimiter=','] - Column delimiter character
 * @property {boolean} [hasHeader=true] - Whether the first row contains column headers
 * @property {string} [arrayDelimiter='|'] - Delimiter for array values within cells
 */
interface CsvDataReaderOptions {
    delimiter?: string;
    hasHeader?: boolean;
    arrayDelimiter?: string;
}

/**
 * CSV Data Reader Class
 *
 * @class CsvDataReader
 * @extends {BaseDataReader}
 *
 * @description
 * CsvDataReader reads and parses test data from CSV (Comma-Separated Values) files.
 * It uses the PapaParse library for robust CSV parsing and automatically converts
 * CSV data to JSON format matching the structure produced by JsonDataReader.
 *
 * ## CSV Format Requirements:
 *
 * ### Expected CSV Structure:
 * ```csv
 * id,testName,todoTitle,todoDescription,shouldComplete,expectedCount,tags,enabled
 * TODO-001,Add simple todo,Buy groceries,Get milk and bread,false,1,smoke|add,true
 * TODO-002,Complete todo,Walk the dog,Take Rex for a walk,true,1,smoke|complete,true
 * ```
 *
 * ### Column Types:
 * - **String columns**: Returned as-is (trimmed)
 * - **Boolean columns**: `enabled`, `shouldComplete`, `completed`, `active`
 *   - Accepts: `true`, `false`, `yes`, `no`, `1`, `0`
 * - **Numeric columns**: `expectedCount`, `count`, `quantity`, `price`, `amount`, `total`
 * - **Array columns**: `tags` (pipe-delimited: `"smoke|add"` → `["smoke", "add"]`)
 *
 * ## Key Features:
 * - Automatic type conversion (strings to booleans, numbers, arrays)
 * - Configurable delimiters for columns and array values
 * - Header row support
 * - Empty line skipping
 * - Custom column mapping
 * - Consistent JSON output format
 *
 * ## JSON Normalization:
 * The reader converts CSV data to match JSON format:
 * - `"true"` / `"false"` → `true` / `false` (boolean)
 * - `"1"` / `"0"` for boolean columns → `true` / `false`
 * - `"smoke|add"` → `["smoke", "add"]` (array)
 * - `""` / `"null"` → `null`
 *
 * @example
 * // Basic usage
 * const reader = new CsvDataReader('./testdata.csv');
 * const todos = await reader.readAll<TodoTestData>();
 *
 * @example
 * // With custom options
 * const reader = new CsvDataReader('./testdata.csv', {
 *   delimiter: ';',           // Use semicolon delimiter
 *   hasHeader: true,          // First row is header
 *   arrayDelimiter: ','       // Use comma for array values
 * });
 *
 * @example
 * // Using column mapping
 * const reader = new CsvDataReader('./external-data.csv');
 * const data = await reader.readWithMapping<TodoTestData>({
 *   'task_id': 'id',
 *   'task_name': 'testName',
 *   'title': 'todoTitle'
 * });
 *
 * @see {@link BaseDataReader} - Parent class with common functionality
 * @see {@link JsonDataReader} - Reference implementation for JSON format
 * @see {@link ExcelDataReader} - Excel file implementation
 * @see {@link DatabaseDataReader} - SQLite database implementation
 */
export class CsvDataReader extends BaseDataReader {
    /**
     * Column delimiter character
     * @private
     * @readonly
     * @type {string}
     * @default ','
     * @description The character used to separate columns in the CSV file.
     * Common values: ',' (comma), ';' (semicolon), '\t' (tab)
     */
    private readonly delimiter: string;

    /**
     * Whether the CSV file has a header row
     * @private
     * @readonly
     * @type {boolean}
     * @default true
     * @description If true, the first row is treated as column headers.
     * Headers are used as property names in the resulting objects.
     */
    private readonly hasHeader: boolean;

    /**
     * Delimiter used for array values within CSV cells
     * @private
     * @readonly
     * @type {string}
     * @default '|'
     * @description The character used to separate multiple values within a single cell.
     * For example, tags column: "smoke|regression|ui" becomes ["smoke", "regression", "ui"]
     */
    private readonly arrayDelimiter: string;

    /**
     * Creates an instance of CsvDataReader
     *
     * @constructor
     * @param {string} filePath - Path to the CSV file
     * @param {CsvDataReaderOptions} [options] - Optional configuration options
     * @param {string} [options.delimiter=','] - Column delimiter character
     * @param {boolean} [options.hasHeader=true] - Whether first row contains headers
     * @param {string} [options.arrayDelimiter='|'] - Delimiter for array values in cells
     *
     * @description
     * Initializes the CSV data reader with the specified file path and parsing options.
     *
     * @example
     * // Default options (comma-delimited, with headers)
     * const reader = new CsvDataReader('./testdata.csv');
     *
     * @example
     * // Custom delimiter and array separator
     * const reader = new CsvDataReader('./testdata.csv', {
     *   delimiter: ';',
     *   arrayDelimiter: ','
     * });
     *
     * @example
     * // CSV without header row
     * const reader = new CsvDataReader('./data.csv', { hasHeader: false });
     */
    constructor(filePath: string, options?: CsvDataReaderOptions) {
        super(filePath, 'csv');
        this.delimiter = options?.delimiter || ',';
        this.hasHeader = options?.hasHeader !== false; // Default to true
        this.arrayDelimiter = options?.arrayDelimiter || '|'; // Default pipe delimiter for arrays
    }

    /**
     * Read CSV data with custom column mapping
     *
     * @template T - The type of data objects to return
     * @param {Record<string, string>} columnMapping - Map of CSV column names to target property names
     * @returns {Promise<T[]>} Promise resolving to array of objects with mapped property names
     *
     * @description
     * Reads CSV data and remaps column names according to the provided mapping.
     * Useful when CSV column headers don't match your interface property names.
     *
     * ## Use Cases:
     * - Importing external CSV files with different naming conventions
     * - Standardizing data from multiple sources
     * - Renaming cryptic column names to meaningful property names
     *
     * @example
     * // CSV has: task_id, task_name, description
     * // Need:    id, testName, todoDescription
     * const reader = new CsvDataReader('./external.csv');
     * const data = await reader.readWithMapping<TodoTestData>({
     *   'task_id': 'id',
     *   'task_name': 'testName',
     *   'description': 'todoDescription'
     * });
     */
    async readWithMapping<T>(columnMapping: Record<string, string>): Promise<T[]> {
        const rawData = await this.readAll<Record<string, unknown>>();

        return rawData.map((row) => {
            const mapped: Record<string, unknown> = {};
            for (const [csvColumn, targetKey] of Object.entries(columnMapping)) {
                if (row[csvColumn] !== undefined) {
                    mapped[targetKey] = row[csvColumn];
                }
            }
            return mapped as T;
        });
    }

    /**
     * Get column headers from the CSV file
     *
     * @returns {Promise<string[]>} Promise resolving to array of column header names
     *
     * @description
     * Reads and returns the column headers from the first line of the CSV file.
     * Returns empty array if the CSV was configured without headers.
     *
     * ## Use Cases:
     * - Inspecting CSV structure before processing
     * - Validating expected columns exist
     * - Building dynamic column mappings
     *
     * @example
     * const reader = new CsvDataReader('./testdata.csv');
     * const headers = await reader.getHeaders();
     * console.log(headers);
     * // ['id', 'testName', 'todoTitle', 'shouldComplete', 'enabled', 'tags']
     */
    async getHeaders(): Promise<string[]> {
        const fileContent = await fs.readFile(this.filePath, 'utf-8');
        const firstLine = fileContent.split('\n')[0];

        if (this.hasHeader) {
            return firstLine.split(this.delimiter).map((h) => h.trim());
        }

        return [];
    }

    /**
     * Parse CSV data from file and convert to JSON format
     *
     * @protected
     * @template T - The type of data objects to return
     * @returns {Promise<T[]>} Promise resolving to an array of parsed and normalized data objects
     * @throws {Error} If file cannot be read or CSV is malformed
     *
     * @description
     * Reads the CSV file, parses it using PapaParse, and converts each row to
     * a JSON object with proper type conversion.
     *
     * ## Parsing Process:
     * 1. Read file content as UTF-8 string
     * 2. Parse CSV using PapaParse with configured options
     * 3. Transform each row using transformRowToJson()
     * 4. Return array of typed objects
     *
     * ## PapaParse Configuration:
     * - `header`: Uses first row as property names
     * - `delimiter`: Custom column separator
     * - `skipEmptyLines`: Ignores blank rows
     * - `dynamicTyping`: Auto-converts numbers and booleans
     * - `transformHeader`: Trims whitespace from headers
     */
    protected async parseData<T>(): Promise<T[]> {
        const fileContent = await fs.readFile(this.filePath, 'utf-8');

        return new Promise((resolve, reject) => {
            Papa.parse<T>(fileContent, {
                header: this.hasHeader,
                delimiter: this.delimiter,
                skipEmptyLines: true,
                dynamicTyping: true, // Automatically convert numbers and booleans
                transformHeader: (header: string) => header.trim(),
                complete: (results) => {
                    if (results.errors.length > 0) {
                        this.logger.warn(`CSV parsing warnings: ${JSON.stringify(results.errors)}`);
                    }

                    // Transform data to ensure consistent JSON types
                    const transformedData = (results.data as unknown[]).map((row) =>
                        this.transformRowToJson(row as Record<string, unknown>)
                    ) as T[];

                    this.logger.debug(`Converted ${transformedData.length} CSV rows to JSON format`);
                    resolve(transformedData);
                },
                error: (error: Error) => {
                    reject(error);
                },
            });
        });
    }

    /**
     * Transform a CSV row to JSON format with proper type conversion
     *
     * @private
     * @param {Record<string, unknown>} row - Raw CSV row as key-value pairs
     * @returns {Record<string, unknown>} Transformed row with proper JSON types
     *
     * @description
     * Converts a raw CSV row to a properly typed JSON object. This method ensures
     * that data from CSV matches the same format as data from JsonDataReader.
     *
     * ## Type Conversion Rules:
     *
     * | Column Type | CSV Value | JSON Output |
     * |-------------|-----------|-------------|
     * | Array (tags) | `"smoke\|add"` | `["smoke", "add"]` |
     * | Boolean | `"true"`, `"yes"`, `"1"` | `true` |
     * | Boolean | `"false"`, `"no"`, `"0"` | `false` |
     * | Number | `"42"` | `42` |
     * | Null | `""`, `"null"` | `null` |
     * | String | `"text"` | `"text"` |
     *
     * ## Known Column Types:
     * - **Array columns**: `tags`
     * - **Boolean columns**: `enabled`, `shouldComplete`, `completed`, `active`
     * - **Numeric columns**: `expectedCount`, `count`, `quantity`, `price`, `amount`, `total`
     */
    private transformRowToJson(row: Record<string, unknown>): Record<string, unknown> {
        const jsonObject: Record<string, unknown> = {};

        // Columns that should be converted to arrays (pipe-delimited in CSV)
        const arrayColumns = ['tags'];

        // Columns that should be numbers
        const numericColumns = ['expectedCount', 'count', 'quantity', 'price', 'amount', 'total'];

        // Columns that should be booleans
        const booleanColumns = ['enabled', 'shouldComplete', 'completed', 'active'];

        for (const [key, value] of Object.entries(row)) {
            const normalizedKey = key.trim();

            // Handle array columns (convert pipe-delimited strings to arrays)
            if (arrayColumns.includes(normalizedKey)) {
                jsonObject[normalizedKey] = this.convertToArray(value);
                continue;
            }

            // Handle boolean columns
            if (booleanColumns.includes(normalizedKey)) {
                jsonObject[normalizedKey] = this.convertToBoolean(value);
                continue;
            }

            // Handle numeric columns
            if (numericColumns.includes(normalizedKey)) {
                jsonObject[normalizedKey] = this.convertToNumber(value);
                continue;
            }

            // Handle other string values
            if (typeof value === 'string') {
                const trimmedValue = value.trim();

                // Check for boolean strings
                if (this.isBooleanString(trimmedValue)) {
                    jsonObject[normalizedKey] = this.convertToBoolean(trimmedValue);
                } else if (trimmedValue === '' || trimmedValue.toLowerCase() === 'null') {
                    jsonObject[normalizedKey] = null;
                } else {
                    jsonObject[normalizedKey] = trimmedValue;
                }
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
     * Converts a delimited string (e.g., "smoke|add|regression") into an array
     * of strings (["smoke", "add", "regression"]). Returns empty array for
     * null, undefined, or empty values.
     *
     * @example
     * convertToArray("smoke|add")    // ["smoke", "add"]
     * convertToArray("single")       // ["single"]
     * convertToArray("")             // []
     * convertToArray(null)           // []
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
     * Convert a value to boolean
     *
     * @private
     * @param {unknown} value - The value to convert
     * @returns {boolean} The boolean representation of the value
     *
     * @description
     * Converts various value types to boolean. Handles strings, numbers, and booleans.
     *
     * ## Conversion Rules:
     * - Boolean: returned as-is
     * - Number: 1 → true, all others → false
     * - String: "true", "yes", "1" → true (case-insensitive)
     * - Other: false
     *
     * @example
     * convertToBoolean("true")   // true
     * convertToBoolean("yes")    // true
     * convertToBoolean("1")      // true
     * convertToBoolean(1)        // true
     * convertToBoolean("false")  // false
     * convertToBoolean("no")     // false
     * convertToBoolean(0)        // false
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
     * Converts various value types to numbers. Returns 0 for invalid or empty values.
     *
     * @example
     * convertToNumber("42")      // 42
     * convertToNumber("3.14")    // 3.14
     * convertToNumber(100)       // 100
     * convertToNumber("invalid") // 0
     * convertToNumber("")        // 0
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
     * Check if a string represents a boolean value
     *
     * @private
     * @param {string} value - The string to check
     * @returns {boolean} True if the string is a boolean representation
     *
     * @description
     * Determines if a string value should be treated as a boolean.
     * Used for columns not in the predefined booleanColumns list.
     *
     * @example
     * isBooleanString("true")  // true
     * isBooleanString("false") // true
     * isBooleanString("yes")   // true
     * isBooleanString("no")    // true
     * isBooleanString("1")     // true
     * isBooleanString("0")     // true
     * isBooleanString("hello") // false
     */
    private isBooleanString(value: string): boolean {
        const lowerValue = value.toLowerCase();
        return ['true', 'false', 'yes', 'no', '1', '0'].includes(lowerValue);
    }
}

export default CsvDataReader;

