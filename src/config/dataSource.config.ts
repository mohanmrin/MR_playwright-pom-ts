/**
 * @fileoverview Data Source Configuration for Data-Driven Testing
 * @description Manages configuration for data-driven testing with multiple data sources.
 * @module config/dataSource.config
 * @author Vicky
 * @version 1.0.0
 */

import path from 'path';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Supported data source types
 * @typedef {'json' | 'csv' | 'excel' | 'db'} DataSourceType
 */
export type DataSourceType = 'json' | 'csv' | 'excel' | 'db';

/**
 * Database types supported
 * @typedef {'sqlite' | 'mysql' | 'postgresql'} DatabaseType
 */
export type DatabaseType = 'sqlite' | 'mysql' | 'postgresql';

/**
 * Data source configuration interface
 *
 * @interface DataSourceConfig
 * @property {DataSourceType} type - Type of data source
 * @property {string} jsonPath - Path to JSON test data file
 * @property {string} csvPath - Path to CSV test data file
 * @property {string} excelPath - Path to Excel test data file
 * @property {DatabaseType} dbType - Database type
 * @property {string} dbPath - Path to database file (for SQLite)
 * @property {string} [dbHost] - Database host
 * @property {number} [dbPort] - Database port
 * @property {string} [dbName] - Database name
 * @property {string} [dbUser] - Database username
 * @property {string} [dbPassword] - Database password
 * @property {string} sheetName - Excel sheet name or DB table name
 */
export interface DataSourceConfig {
    type: DataSourceType;
    jsonPath: string;
    csvPath: string;
    excelPath: string;
    dbType: DatabaseType;
    dbPath: string;
    dbHost?: string;
    dbPort?: number;
    dbName?: string;
    dbUser?: string;
    dbPassword?: string;
    sheetName: string;
}

/**
 * Get the current data source configuration from environment variables
 *
 * @returns {DataSourceConfig} Complete data source configuration
 *
 * @example
 * const config = getDataSourceConfig();
 * console.log(config.type); // 'json', 'csv', 'excel', or 'db'
 *
 * @description
 * ## Environment Variables:
 * - `TEST_DATA_SOURCE`: Data source type (json, csv, excel, db)
 * - `DATA_FILE_PATH_JSON`: Path to JSON file
 * - `DATA_FILE_PATH_CSV`: Path to CSV file
 * - `DATA_FILE_PATH_EXCEL`: Path to Excel file
 * - `DB_TYPE`: Database type (sqlite, mysql, postgresql)
 * - `DB_PATH`: Path to SQLite database file
 * - `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`: DB connection
 * - `DATA_SHEET_NAME`: Excel sheet name or DB table name
 */
export function getDataSourceConfig(): DataSourceConfig {
    const projectRoot = path.resolve(__dirname, '..', '..');

    return {
        type: (process.env.TEST_DATA_SOURCE as DataSourceType) || 'json',
        jsonPath: path.join(projectRoot, process.env.DATA_FILE_PATH_JSON || 'src/data/testdata.json'),
        csvPath: path.join(projectRoot, process.env.DATA_FILE_PATH_CSV || 'src/data/testdata.csv'),
        excelPath: path.join(projectRoot, process.env.DATA_FILE_PATH_EXCEL || 'src/data/testdata.xlsx'),
        dbType: (process.env.DB_TYPE as DatabaseType) || 'sqlite',
        dbPath: path.join(projectRoot, process.env.DB_PATH || 'src/data/testdata.db'),
        dbHost: process.env.DB_HOST,
        dbPort: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : undefined,
        dbName: process.env.DB_NAME,
        dbUser: process.env.DB_USER,
        dbPassword: process.env.DB_PASSWORD,
        sheetName: process.env.DATA_SHEET_NAME || 'todos',
    };
}

/**
 * Get the current data source type
 *
 * @returns {DataSourceType} Current data source type
 *
 * @example
 * const sourceType = getCurrentDataSourceType(); // 'json'
 */
export function getCurrentDataSourceType(): DataSourceType {
    return getDataSourceConfig().type;
}

