/**
 * @fileoverview Global Teardown for Playwright Tests
 * @description Runs once after all tests complete.
 * Used for cleanup like removing test data, closing connections, etc.
 * @module fixtures/global-teardown
 * @author Vicky
 * @version 1.0.0
 */

import {FullConfig} from '@playwright/test';
import {Logger} from '../utils/logger';
import fs from 'fs';
import path from 'path';

/**
 * Global teardown function
 *
 * @async
 * @param {FullConfig} config - Playwright full configuration
 * @returns {Promise<void>}
 *
 * @description
 * Performs cleanup after all tests:
 * - Cleans up auth files (optional)
 * - Cleans up test database (optional)
 * - Generates summary report
 *
 * @example
 * // In playwright.config.ts
 * export default defineConfig({
 *   globalTeardown: './src/fixtures/global-teardown.ts',
 * });
 */
async function globalTeardown(_config: FullConfig): Promise<void> {
    const logger = new Logger('GlobalTeardown');
    logger.info('Starting global teardown...');

    // Example: Clean up test data
    // Uncomment and modify for your application
    /*
    // Clean up auth files (optional - keep for faster subsequent runs)
    const authDir = '.auth';
    if (fs.existsSync(authDir) && process.env.CLEAN_AUTH === 'true') {
      fs.rmSync(authDir, { recursive: true });
      logger.info('Cleaned up auth directory');
    }
    */

    // Example: Clean up test database
    /*
    const dbCleanup = async () => {
      // Connect to test database
      // Delete test records
      // Close connection
    };
    await dbCleanup();
    */

    // Example: Generate summary report
    const resultsFile = path.join('test-results', 'results.json');
    if (fs.existsSync(resultsFile)) {
        try {
            const results = JSON.parse(fs.readFileSync(resultsFile, 'utf-8'));
            const summary = {
                total: results.stats?.expected || 0,
                passed: results.stats?.expected || 0,
                failed: results.stats?.unexpected || 0,
                skipped: results.stats?.skipped || 0,
                duration: results.stats?.duration || 0,
            };
            logger.info(`Test Summary: ${JSON.stringify(summary)}`);
        } catch (error) {
            logger.warn('Could not parse results file');
        }
    }

    logger.info('Global teardown completed');
}

export default globalTeardown;

