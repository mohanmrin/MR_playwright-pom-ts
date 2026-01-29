/**
 * @fileoverview Excel Data Reader Module
 * @description Reads and parses test data from Excel files (.xlsx, .xls) using the xlsx library.
 * Automatically converts Excel data to consistent JSON format matching the TodoTestData interface.
 * @module utils/dataReaders/ExcelDataReader
 * @author Vicky
 * @version 1.0.0
 */

import {BaseDataReader} from './BaseDataReader';
import * as XLSX from 'xlsx';

/**
 * Configuration options for ExcelDataReader
 *
 * @interface ExcelDataReaderOptions
 * @description Options to customize Excel parsing behavior
 *
 * @property {string} [arrayDelimiter='|'] - Delimiter for array values within cells
 */
interface ExcelDataReaderOptions {
    arrayDelimiter?: string;
}

/**
 * Excel Data Reader Class
 *
 * @class ExcelDataReader
 * @extends {BaseDataReader}
 *
 * @description
 * ExcelDataReader reads and parses test data from Excel files (.xlsx, .xls).
 * It uses the SheetJS (xlsx) library for robust Excel parsing and automatically
 * converts Excel data to JSON format matching the structure produced by JsonDataReader.
 *
 * ## Supported Formats:
 * - `.xlsx` - Excel 2007+ Open XML Format
 * - `.xls` - Excel 97-2003 Binary Format
 * - `.xlsm` - Excel with Macros (macros are ignored)
 *
 * ## Excel Structure Requirements:
 *
 * ### Expected Sheet Structure:
 * ```
 * | id       | testName           | todoTitle      | shouldComplete | tags           | enabled |
 * |----------|-------------------|----------------|----------------|----------------|---------|
 * | TODO-001 | Add simple todo   | Buy groceries  | FALSE          | smoke|add      | TRUE    |
 * | TODO-002 | Complete todo     | Walk the dog   | TRUE           | smoke|complete | TRUE    |
 * ```
 *
 * ### Column Types:
 * - **String columns**: Returned as-is (trimmed)
 * - **Boolean columns**: `enabled`, `shouldComplete`, `completed`, `active`
 *   - Accepts: TRUE/FALSE, Yes/No, 1/0 (Excel boolean or text)
 * - **Numeric columns**: `expectedCount`, `count`, `quantity`, `price`, `amount`, `total`
 * - **Array columns**: `tags` (pipe-delimited: "smoke|add" → ["smoke", "add"])
 *
 * ## Key Features:
 * - Multi-sheet workbook support
 * - Automatic type conversion (strings to booleans, numbers, arrays)
 * - Cell range reading for partial data extraction
 * - Header row detection
 * - Workbook caching for performance
 * - Consistent JSON output format
 *
 * ## JSON Normalization:
 * The reader converts Excel data to match JSON format:
 * - Excel TRUE/FALSE → `true`/`false` (boolean)
 * - Text "yes"/"no" → `true`/`false`
 * - "smoke|add" → `["smoke", "add"]` (array)
 * - Empty cells → `null`
 *
 * @example
 * // Basic usage with default sheet
 * const reader = new ExcelDataReader('./testdata.xlsx');
 * const todos = await reader.readAll<TodoTestData>();
 *
 * @example
 * // Read specific sheet
 * const reader = new ExcelDataReader('./testdata.xlsx', 'todos');
 * const todos = await reader.readAll<TodoTestData>();
 *
 * @example
 * // Read multiple sheets
 * const reader = new ExcelDataReader('./testdata.xlsx');
 * const sheets = reader.getSheetNames(); // ['todos', 'users', 'api']
 * const todos = await reader.readSheet<TodoTestData>('todos');
 * const users = await reader.readSheet<UserTestData>('users');
 *
 * @example
 * // Read specific range
 * const reader = new ExcelDataReader('./testdata.xlsx', 'todos');
 * const subset = await reader.readRange<TodoTestData>('todos', 'A1:F5');
 *
 * @see {@link BaseDataReader} - Parent class with common functionality
 * @see {@link JsonDataReader} - Reference implementation for JSON format
 * @see {@link CsvDataReader} - CSV file implementation
 * @see {@link DatabaseDataReader} - SQLite database implementation
 */
export class ExcelDataReader extends BaseDataReader {
    /**
     * Name of the sheet to read from the workbook
     * @private
     * @readonly
     * @type {string | undefined}
     * @description If specified, this sheet is used for all read operations.
     * If not specified, the first sheet in the workbook is used.
     */
    private readonly sheetName?: string;

    /**
     * Cached workbook instance
     * @private
     * @type {XLSX.WorkBook | null}
     * @description The loaded workbook is cached to avoid repeated file reads.
     * Set to null initially and populated on first access.
     */
    private workbook: XLSX.WorkBook | null = null;

    /**
     * Delimiter used for array values within Excel cells
     * @private
     * @readonly
     * @type {string}
     * @default '|'
     * @description The character used to separate multiple values within a single cell.
     * For example, tags column: "smoke|regression|ui" becomes ["smoke", "regression", "ui"]
     */
    private readonly arrayDelimiter: string;

    /**
     * Creates an instance of ExcelDataReader
     *
     * @constructor
     * @param {string} filePath - Path to the Excel file (.xlsx, .xls)
     * @param {string} [sheetName] - Optional name of the sheet to read
     * @param {ExcelDataReaderOptions} [options] - Optional configuration options
     * @param {string} [options.arrayDelimiter='|'] - Delimiter for array values in cells
     *
     * @description
     * Initializes the Excel data reader with the specified file path, optional sheet name,
     * and parsing options. The workbook is not loaded until the first read operation.
     *
     * @example
     * // Read first sheet with default options
     * const reader = new ExcelDataReader('./testdata.xlsx');
     *
     * @example
     * // Read specific sheet
     * const reader = new ExcelDataReader('./testdata.xlsx', 'todos');
     *
     * @example
     * // Custom array delimiter
     * const reader = new ExcelDataReader('./testdata.xlsx', 'todos', {
     *   arrayDelimiter: ','
     * });
     */
    constructor(filePath: string, sheetName?: string, options?: ExcelDataReaderOptions) {
        super(filePath, 'excel');
        this.sheetName = sheetName;
        this.arrayDelimiter = options?.arrayDelimiter || '|'; // Default pipe delimiter for arrays
    }

    /**
     * Read data from a specific sheet in the workbook
     *
     * @template T - The type of data objects to return
     * @param {string} sheetName - Name of the sheet to read
     * @returns {Promise<T[]>} Promise resolving to array of data objects from the sheet
     *
     * @description
     * Reads and parses data from a specific sheet, regardless of the sheet
     * specified in the constructor. Useful for workbooks with multiple data sets.
     *
     * @example
     * const reader = new ExcelDataReader('./testdata.xlsx');
     * const todos = await reader.readSheet<TodoTestData>('todos');
     * const users = await reader.readSheet<UserTestData>('users');
     */
    async readSheet<T>(sheetName: string): Promise<T[]> {
        const workbook = this.loadWorkbook();
        const worksheet = workbook.Sheets[sheetName];

        if (!worksheet) {
            this.logger.warn(`Sheet '${sheetName}' not found`);
            return [];
        }

        const rawData = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
            defval: null,
            raw: false,
        });

        return rawData.map((row) => this.transformRow(row)) as T[];
    }

    /**
     * Get all sheet names in the workbook
     *
     * @returns {string[]} Array of sheet names
     *
     * @description
     * Returns the names of all sheets in the Excel workbook.
     * Useful for discovering available data sets or iterating over all sheets.
     *
     * @example
     * const reader = new ExcelDataReader('./testdata.xlsx');
     * const sheets = reader.getSheetNames();
     * console.log(sheets); // ['todos', 'users', 'api']
     */
    getSheetNames(): string[] {
        const workbook = this.loadWorkbook();
        return workbook.SheetNames;
    }

    /**
     * Read data from a specific cell range
     *
     * @template T - The type of data objects to return
     * @param {string} sheetName - Name of the sheet to read from
     * @param {string} range - Excel range notation (e.g., "A1:F10")
     * @returns {Promise<T[]>} Promise resolving to array of data objects from the range
     * @throws {Error} If the specified sheet is not found
     *
     * @description
     * Reads and parses data from a specific cell range within a sheet.
     * Useful for extracting subsets of data or working with non-standard layouts.
     *
     * ## Range Notation:
     * - `"A1:F10"` - Cells from A1 to F10
     * - `"B2:D5"` - Cells from B2 to D5 (skips header row)
     *
     * @example
     * const reader = new ExcelDataReader('./testdata.xlsx');
     * // Read first 5 data rows (assuming row 1 is header)
     * const subset = await reader.readRange<TodoTestData>('todos', 'A1:H6');
     */
    async readRange<T>(sheetName: string, range: string): Promise<T[]> {
        const workbook = this.loadWorkbook();
        const worksheet = workbook.Sheets[sheetName];

        if (!worksheet) {
            throw new Error(`Sheet '${sheetName}' not found`);
        }

        // Create a new worksheet with only the specified range
        const rangedWorksheet = XLSX.utils.sheet_to_json<Record<string, unknown>>(
            worksheet,
            {range, defval: null, raw: false}
        );

        return rangedWorksheet.map((row) => this.transformRow(row)) as T[];
    }

    /**
     * Get column headers from a sheet
     *
     * @param {string} [sheetName] - Optional sheet name (uses configured or first sheet if not specified)
     * @returns {string[]} Array of column header names
     *
     * @description
     * Reads and returns the column headers from the first row of the specified sheet.
     * Useful for inspecting sheet structure or building dynamic mappings.
     *
     * @example
     * const reader = new ExcelDataReader('./testdata.xlsx', 'todos');
     * const headers = reader.getHeaders();
     * console.log(headers);
     * // ['id', 'testName', 'todoTitle', 'shouldComplete', 'expectedCount', 'tags', 'enabled']
     */
    getHeaders(sheetName?: string): string[] {
        const workbook = this.loadWorkbook();
        const sheet = sheetName || this.sheetName || workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheet];

        if (!worksheet || !worksheet['!ref']) {
            return [];
        }

        const range = XLSX.utils.decode_range(worksheet['!ref']);
        const headers: string[] = [];

        for (let col = range.s.c; col <= range.e.c; col++) {
            const cellAddress = XLSX.utils.encode_cell({r: 0, c: col});
            const cell = worksheet[cellAddress];
            headers.push(cell ? String(cell.v) : '');
        }

        return headers;
    }

    /**
     * Parse Excel data from file and convert to JSON format
     *
     * @protected
     * @template T - The type of data objects to return
     * @returns {Promise<T[]>} Promise resolving to an array of parsed and normalized data objects
     * @throws {Error} If the specified sheet is not found in the workbook
     *
     * @description
     * Reads the specified sheet (or first sheet) from the Excel workbook and converts
     * each row to a JSON object with proper type conversion.
     *
     * ## Parsing Process:
     * 1. Load workbook (cached after first load)
     * 2. Get the specified sheet or first sheet
     * 3. Convert sheet to JSON using xlsx library
     * 4. Transform each row using transformRowToJson()
     * 5. Return array of typed objects
     */
    protected async parseData<T>(): Promise<T[]> {
        const workbook = this.loadWorkbook();

        // Use specified sheet or first sheet
        const sheetName = this.sheetName || workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        if (!worksheet) {
            throw new Error(`Sheet '${sheetName}' not found in Excel file`);
        }

        // Convert to JSON with header row
        const rawData = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
            defval: null, // Default value for empty cells
            raw: false, // Get formatted values
        });

        // Transform data to consistent JSON format
        const jsonData = rawData.map((row) => this.transformRowToJson(row));
        this.logger.debug(`Converted ${jsonData.length} Excel rows to JSON format`);

        return jsonData as T[];
    }

    /**
     * Load and cache the Excel workbook
     *
     * @private
     * @returns {XLSX.WorkBook} The loaded workbook
     *
     * @description
     * Loads the Excel file into memory and caches it for subsequent operations.
     * Uses lazy loading - the file is only read when first needed.
     */
    private loadWorkbook(): XLSX.WorkBook {
        if (!this.workbook) {
            this.workbook = XLSX.readFile(this.filePath);
        }
        return this.workbook;
    }

    /**
     * Transform an Excel row to JSON format with proper type conversion
     *
     * @private
     * @param {Record<string, unknown>} row - Raw Excel row as key-value pairs
     * @returns {Record<string, unknown>} Transformed row with proper JSON types
     *
     * @description
     * Converts a raw Excel row to a properly typed JSON object. This method ensures
     * that data from Excel matches the same format as data from JsonDataReader.
     *
     * ## Type Conversion Rules:
     *
     * | Column Type | Excel Value | JSON Output |
     * |-------------|-------------|-------------|
     * | Array (tags) | "smoke\|add" | `["smoke", "add"]` |
     * | Boolean | TRUE, "yes", 1 | `true` |
     * | Boolean | FALSE, "no", 0 | `false` |
     * | Number | 42 (or "42") | `42` |
     * | Null | (empty cell) | `null` |
     * | String | "text" | `"text"` |
     *
     * ## Known Column Types:
     * - **Array columns**: `tags`
     * - **Boolean columns**: `enabled`, `shouldComplete`, `completed`, `active`
     * - **Numeric columns**: `expectedCount`, `count`, `quantity`, `price`, `amount`, `total`
     */
    private transformRowToJson(row: Record<string, unknown>): Record<string, unknown> {
        const jsonObject: Record<string, unknown> = {};

        // Columns that should be converted to arrays (pipe-delimited in Excel)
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
                } else if (/^-?\d+(\.\d+)?$/.test(trimmedValue)) {
                    // Auto-convert pure numeric strings to numbers
                    jsonObject[normalizedKey] = parseFloat(trimmedValue);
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
     * of strings. Returns empty array for null, undefined, or empty values.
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
     * Converts various value types to boolean. Handles Excel booleans,
     * strings, and numbers.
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
     */
    private isBooleanString(value: string): boolean {
        const lowerValue = value.toLowerCase();
        return ['true', 'false', 'yes', 'no', '1', '0'].includes(lowerValue);
    }

    /**
     * Legacy transform method for backward compatibility
     *
     * @private
     * @deprecated Use transformRowToJson instead
     * @param {Record<string, unknown>} row - Raw Excel row
     * @returns {Record<string, unknown>} Transformed row
     */
    private transformRow(row: Record<string, unknown>): Record<string, unknown> {
        return this.transformRowToJson(row);
    }
}

export default ExcelDataReader;

