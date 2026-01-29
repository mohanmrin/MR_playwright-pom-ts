/**
 * @fileoverview JSON Data Reader Module
 * @description Reads and parses test data from JSON files. Serves as the reference
 * implementation for the data reader pattern since JSON is the native format.
 * @module utils/dataReaders/JsonDataReader
 * @author Vicky
 * @version 1.0.0
 */

import {BaseDataReader} from './BaseDataReader';
import fs from 'fs/promises';

/**
 * JSON Data Reader Class
 *
 * @class JsonDataReader
 * @extends {BaseDataReader}
 *
 * @description
 * JsonDataReader reads and parses test data from JSON files. It supports both
 * simple JSON arrays and complex nested JSON structures with named sections.
 *
 * This is the reference implementation for data readers since JSON is the native
 * format for JavaScript/TypeScript. Other data readers (CSV, Excel, Database)
 * convert their data to match the JSON format produced by this reader.
 *
 * ## Supported JSON Structures:
 *
 * ### 1. Simple Array
 * ```json
 * [
 *   { "id": "1", "name": "Item 1" },
 *   { "id": "2", "name": "Item 2" }
 * ]
 * ```
 *
 * ### 2. Object with Named Sections
 * ```json
 * {
 *   "todos": [...],
 *   "users": [...],
 *   "api": [...]
 * }
 * ```
 *
 * ### 3. Object with 'data' Property
 * ```json
 * {
 *   "metadata": {...},
 *   "data": [...]
 * }
 * ```
 *
 * ## Key Features:
 * - Automatic section/key navigation in nested JSON
 * - Support for multiple data sets in single file
 * - Section discovery for dynamic data loading
 * - Native JSON parsing (no type conversion needed)
 *
 * @example
 * // Basic usage with section name
 * const reader = new JsonDataReader('./testdata.json', 'todos');
 * const todos = await reader.readAll<TodoTestData>();
 *
 * @example
 * // Reading different sections from same file
 * const reader = new JsonDataReader('./testdata.json');
 * const todos = await reader.readSection<TodoTestData>('todos');
 * const users = await reader.readSection<UserTestData>('users');
 *
 * @example
 * // Discovering available sections
 * const sections = await reader.getSections();
 * // Returns: ['todos', 'users', 'api']
 *
 * @see {@link BaseDataReader} - Parent class with common functionality
 * @see {@link CsvDataReader} - CSV file implementation
 * @see {@link ExcelDataReader} - Excel file implementation
 * @see {@link DatabaseDataReader} - SQLite database implementation
 */
export class JsonDataReader extends BaseDataReader {
    /**
     * Name of the section/key to read from the JSON file
     * @private
     * @readonly
     * @type {string | undefined}
     * @description If specified, the reader will look for this key in the JSON object
     * and return the data under that key. If not specified, the reader attempts to
     * return the root array or the 'data' property.
     */
    private readonly sheetName?: string;

    /**
     * Creates an instance of JsonDataReader
     *
     * @constructor
     * @param {string} filePath - Path to the JSON file
     * @param {string} [sheetName] - Optional section/key name to read from the JSON
     *
     * @description
     * Initializes the JSON data reader with the specified file path and optional
     * section name. The sheetName parameter is named for consistency with Excel
     * readers but represents a top-level key in the JSON structure.
     *
     * @example
     * // Read the 'todos' section from testdata.json
     * const reader = new JsonDataReader('./testdata.json', 'todos');
     *
     * @example
     * // Read root level data (array or 'data' property)
     * const reader = new JsonDataReader('./testdata.json');
     */
    constructor(filePath: string, sheetName?: string) {
        super(filePath, 'json');
        this.sheetName = sheetName;
    }

    /**
     * Read data from a specific section/key in the JSON file
     *
     * @template T - The type of data objects to return
     * @param {string} sectionName - The name of the section/key to read
     * @returns {Promise<T[]>} Promise resolving to an array of data from the section
     *
     * @description
     * Reads data from a named section in the JSON file. This allows reading
     * multiple different data sets from a single JSON file.
     *
     * ## Use Cases:
     * - Reading different test data types from one file
     * - Organizing related data sets together
     * - Switching between data sets at runtime
     *
     * ## Behavior:
     * - If section exists and is array, returns the array
     * - If section exists and is object, wraps in array
     * - If section doesn't exist, logs warning and returns empty array
     *
     * @example
     * const reader = new JsonDataReader('./testdata.json');
     *
     * // Read different sections
     * const todos = await reader.readSection<TodoTestData>('todos');
     * const users = await reader.readSection<UserTestData>('users');
     * const apiTests = await reader.readSection<ApiTestData>('api');
     *
     * @example
     * // JSON file structure:
     * // {
     * //   "todos": [...],
     * //   "users": [...],
     * //   "api": [...]
     * // }
     */
    async readSection<T>(sectionName: string): Promise<T[]> {
        const fileContent = await fs.readFile(this.filePath, 'utf-8');
        const jsonData = JSON.parse(fileContent);

        if (jsonData[sectionName]) {
            const data = jsonData[sectionName];
            return Array.isArray(data) ? data : [data];
        }

        this.logger.warn(`Section '${sectionName}' not found in JSON file`);
        return [];
    }

    /**
     * Get all available sections in the JSON file
     *
     * @returns {Promise<string[]>} Promise resolving to an array of section names
     *
     * @description
     * Returns the names of all top-level keys in the JSON file. This is useful
     * for discovering what data sets are available in a multi-section JSON file.
     *
     * ## Behavior:
     * - If JSON root is an object, returns all keys
     * - If JSON root is an array, returns empty array (no sections)
     *
     * @example
     * const reader = new JsonDataReader('./testdata.json');
     * const sections = await reader.getSections();
     * console.log(sections); // ['todos', 'users', 'api']
     *
     * @example
     * // Dynamically load all sections
     * const sections = await reader.getSections();
     * for (const section of sections) {
     *   const data = await reader.readSection(section);
     *   console.log(`${section}: ${data.length} items`);
     * }
     */
    async getSections(): Promise<string[]> {
        const fileContent = await fs.readFile(this.filePath, 'utf-8');
        const jsonData = JSON.parse(fileContent);

        if (typeof jsonData === 'object' && !Array.isArray(jsonData)) {
            return Object.keys(jsonData);
        }

        return [];
    }

    /**
     * Parse JSON data from file
     *
     * @protected
     * @template T - The type of data objects to return
     * @returns {Promise<T[]>} Promise resolving to an array of parsed data objects
     * @throws {Error} If file cannot be read or JSON is invalid
     *
     * @description
     * Reads and parses the JSON file, handling various JSON structures:
     *
     * ## Parsing Logic:
     * 1. If `sheetName` is provided and exists as a key, returns that section
     * 2. If root is an array, returns it directly
     * 3. If root has a 'data' property that's an array, returns that
     * 4. Otherwise, wraps the root object in an array
     *
     * @example
     * // Internal method - called by readAll()
     * const data = await this.parseData<TodoTestData>();
     */
    protected async parseData<T>(): Promise<T[]> {
        const fileContent = await fs.readFile(this.filePath, 'utf-8');
        const jsonData = JSON.parse(fileContent);

        // If sheetName is provided, look for that key in the JSON
        if (this.sheetName && jsonData[this.sheetName]) {
            const data = jsonData[this.sheetName];
            return Array.isArray(data) ? data : [data];
        }

        // If the JSON is an array, return it directly
        if (Array.isArray(jsonData)) {
            return jsonData;
        }

        // If it's an object with a 'data' property, return that
        if (jsonData.data && Array.isArray(jsonData.data)) {
            return jsonData.data;
        }

        // Otherwise, wrap it in an array
        return [jsonData];
    }
}

export default JsonDataReader;

