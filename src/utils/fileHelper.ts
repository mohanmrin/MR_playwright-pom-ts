/**
 * @fileoverview File Helper Utility for File Operations
 * @description Handles file operations for uploads, downloads, and test data files.
 * @module utils/fileHelper
 * @author Vicky
 * @version 1.0.0
 */

import fs from 'fs';
import path from 'path';
import {Page} from '@playwright/test';
import {Logger} from './logger';

/**
 * Logger instance for file operations
 * @constant
 * @type {Logger}
 */
const logger = new Logger('FileHelper');

/**
 * Default downloads directory
 * @constant
 * @type {string}
 */
const DOWNLOADS_DIR = 'test-results/downloads';

/**
 * Default uploads directory
 * @constant
 * @type {string}
 */
const UPLOADS_DIR = 'test-data/uploads';

/**
 * Default temp directory
 * @constant
 * @type {string}
 */
const TEMP_DIR = 'test-results/temp';

/**
 * Ensure a directory exists, creating it if necessary
 *
 * @param {string} dirPath - Directory path to ensure exists
 *
 * @example
 * ensureDir('test-results/screenshots');
 */
export function ensureDir(dirPath: string): void {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, {recursive: true});
        logger.debug(`Created directory: ${dirPath}`);
    }
}

/**
 * Create a temporary file with specified content
 *
 * @param {string} filename - Name of the file to create
 * @param {string} content - Content to write to the file
 * @returns {string} Full path to the created file
 *
 * @example
 * const filePath = createTempFile('test.txt', 'Hello World');
 */
export function createTempFile(filename: string, content: string): string {
    ensureDir(TEMP_DIR);
    const filePath = path.join(TEMP_DIR, filename);
    fs.writeFileSync(filePath, content);
    logger.debug(`Created temp file: ${filePath}`);
    return filePath;
}

/**
 * Create a temporary file with random content of specified size
 *
 * @param {string} filename - Name of the file to create
 * @param {number} [sizeInBytes=1024] - Size of the file in bytes
 * @returns {string} Full path to the created file
 *
 * @example
 * const filePath = createRandomFile('large.bin', 1024 * 1024); // 1MB file
 */
export function createRandomFile(filename: string, sizeInBytes: number = 1024): string {
    const content = 'x'.repeat(sizeInBytes);
    return createTempFile(filename, content);
}

/**
 * Read file content as string
 *
 * @param {string} filePath - Path to the file
 * @returns {string} File content
 *
 * @example
 * const content = readFile('test-data/config.txt');
 */
export function readFile(filePath: string): string {
    return fs.readFileSync(filePath, 'utf-8');
}

/**
 * Read and parse a JSON file
 *
 * @template T - Type of the parsed JSON
 * @param {string} filePath - Path to the JSON file
 * @returns {T} Parsed JSON content
 *
 * @example
 * interface Config { apiUrl: string; }
 * const config = readJsonFile<Config>('config.json');
 */
export function readJsonFile<T>(filePath: string): T {
    const content = readFile(filePath);
    return JSON.parse(content) as T;
}

/**
 * Write data to a JSON file
 *
 * @param {string} filePath - Path to the JSON file
 * @param {unknown} data - Data to write
 *
 * @example
 * writeJsonFile('output.json', { result: 'success' });
 */
export function writeJsonFile(filePath: string, data: unknown): void {
    const dir = path.dirname(filePath);
    ensureDir(dir);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    logger.debug(`Wrote JSON file: ${filePath}`);
}

/**
 * Delete a file if it exists
 *
 * @param {string} filePath - Path to the file to delete
 *
 * @example
 * deleteFile('test-results/temp/old-file.txt');
 */
export function deleteFile(filePath: string): void {
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        logger.debug(`Deleted file: ${filePath}`);
    }
}

/**
 * Delete a directory recursively
 *
 * @param {string} dirPath - Path to the directory to delete
 *
 * @example
 * deleteDir('test-results/temp');
 */
export function deleteDir(dirPath: string): void {
    if (fs.existsSync(dirPath)) {
        fs.rmSync(dirPath, {recursive: true});
        logger.debug(`Deleted directory: ${dirPath}`);
    }
}

/**
 * Check if a file exists
 *
 * @param {string} filePath - Path to check
 * @returns {boolean} True if file exists
 *
 * @example
 * if (fileExists('config.json')) { ... }
 */
export function fileExists(filePath: string): boolean {
    return fs.existsSync(filePath);
}

/**
 * Get file size in bytes
 *
 * @param {string} filePath - Path to the file
 * @returns {number} File size in bytes
 *
 * @example
 * const size = getFileSize('download.zip');
 */
export function getFileSize(filePath: string): number {
    const stats = fs.statSync(filePath);
    return stats.size;
}

/**
 * Get file extension (lowercase)
 *
 * @param {string} filePath - Path to the file
 * @returns {string} File extension including dot (e.g., '.json')
 *
 * @example
 * const ext = getFileExtension('data.JSON'); // '.json'
 */
export function getFileExtension(filePath: string): string {
    return path.extname(filePath).toLowerCase();
}

/**
 * Wait for a download to complete and save to specified path
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @param {() => Promise<void>} triggerAction - Action that triggers the download
 * @param {string} [savePath] - Optional path to save the file
 * @returns {Promise<string>} Path to the downloaded file
 *
 * @example
 * const filePath = await waitForDownload(page, async () => {
 *   await page.click('#download-button');
 * });
 */
export async function waitForDownload(
    page: Page,
    triggerAction: () => Promise<void>,
    savePath?: string
): Promise<string> {
    ensureDir(DOWNLOADS_DIR);

    // Start waiting for download before triggering
    const downloadPromise = page.waitForEvent('download');

    // Trigger the download
    await triggerAction();

    // Wait for download to complete
    const download = await downloadPromise;

    // Determine save path
    const filename = download.suggestedFilename();
    const finalPath = savePath || path.join(DOWNLOADS_DIR, filename);

    // Save the file
    await download.saveAs(finalPath);
    logger.info(`Downloaded file: ${finalPath}`);

    return finalPath;
}

/**
 * Get the full path to an upload file
 *
 * @param {string} filename - Name of the upload file
 * @returns {string} Full path to the file
 * @throws {Error} If file does not exist
 *
 * @example
 * const filePath = getUploadFilePath('document.pdf');
 */
export function getUploadFilePath(filename: string): string {
    const filePath = path.join(UPLOADS_DIR, filename);
    if (!fs.existsSync(filePath)) {
        throw new Error(`Upload file not found: ${filePath}`);
    }
    return filePath;
}

/**
 * Create sample upload files for testing
 *
 * Creates sample.txt, sample.json, and sample.csv files in the uploads directory.
 *
 * @example
 * createSampleUploadFiles();
 */
export function createSampleUploadFiles(): void {
    ensureDir(UPLOADS_DIR);

    // Create sample text file
    createTempFile('sample.txt', 'This is a sample text file for upload testing.');

    // Create sample JSON file
    writeJsonFile(path.join(UPLOADS_DIR, 'sample.json'), {test: 'data', value: 123});

    // Create sample CSV file
    const csvContent = 'name,email,age\nJohn,john@example.com,30\nJane,jane@example.com,25';
    fs.writeFileSync(path.join(UPLOADS_DIR, 'sample.csv'), csvContent);

    logger.info('Created sample upload files');
}

/**
 * Clean up temporary files
 *
 * Deletes the entire temp directory.
 *
 * @example
 * cleanupTempFiles();
 */
export function cleanupTempFiles(): void {
    deleteDir(TEMP_DIR);
    logger.info('Cleaned up temp files');
}

/**
 * Clean up downloaded files
 *
 * Deletes the entire downloads directory.
 *
 * @example
 * cleanupDownloads();
 */
export function cleanupDownloads(): void {
    deleteDir(DOWNLOADS_DIR);
    logger.info('Cleaned up downloads');
}

export default {
    ensureDir,
    createTempFile,
    createRandomFile,
    readFile,
    readJsonFile,
    writeJsonFile,
    deleteFile,
    deleteDir,
    fileExists,
    getFileSize,
    getFileExtension,
    waitForDownload,
    getUploadFilePath,
    createSampleUploadFiles,
    cleanupTempFiles,
    cleanupDownloads,
};

