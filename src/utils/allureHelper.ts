/**
 * @fileoverview Allure Report Helper Utilities
 * @module utils/allureHelper
 * @description
 * Provides utilities for integrating with Allure reporting framework.
 * Includes functions for attaching screenshots, logs, and other artifacts
 * to Allure reports for enhanced test visibility and debugging.
 */

import {Page, TestInfo} from '@playwright/test';
import {allure} from 'allure-playwright';
import fs from 'fs';
import path from 'path';
import {Logger} from './logger';

const logger = new Logger('AllureHelper');

/**
 * Capture and attach screenshot on test failure
 * Designed to be used in afterEach hooks
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @param {TestInfo} testInfo - Playwright TestInfo object
 * @returns {Promise<void>}
 *
 * @example
 * test.afterEach(async ({ page }, testInfo) => {
 *   await attachScreenshotOnFailure(page, testInfo);
 * });
 */
export async function attachScreenshotOnFailure(
    page: Page,
    testInfo: TestInfo
): Promise<void> {
    if (testInfo.status !== testInfo.expectedStatus) {
        const screenshotName = `failure-${testInfo.title.replace(/[^a-zA-Z0-9]/g, '_')}`;

        try {
            const screenshot = await page.screenshot({fullPage: true});

            // Attach to Allure
            await allure.attachment(
                `${screenshotName}.png`,
                screenshot,
                'image/png'
            );

            // Also save to disk
            const screenshotDir = path.join('test-results', 'screenshots');
            if (!fs.existsSync(screenshotDir)) {
                fs.mkdirSync(screenshotDir, {recursive: true});
            }

            const screenshotPath = path.join(screenshotDir, `${screenshotName}.png`);
            fs.writeFileSync(screenshotPath, screenshot);

            logger.info(`Screenshot saved: ${screenshotPath}`);
        } catch (error) {
            logger.warn(`Failed to capture failure screenshot: ${error}`);
        }
    }
}

/**
 * Attach page state information on failure
 * Includes URL, title, and console logs
 *
 * @async
 * @param {Page} page - Playwright Page instance
 * @param {TestInfo} testInfo - Playwright TestInfo object
 * @returns {Promise<void>}
 *
 * @example
 * test.afterEach(async ({ page }, testInfo) => {
 *   await attachPageStateOnFailure(page, testInfo);
 * });
 */
export async function attachPageStateOnFailure(
    page: Page,
    testInfo: TestInfo
): Promise<void> {
    if (testInfo.status !== testInfo.expectedStatus) {
        try {
            const pageState = {
                url: page.url(),
                title: await page.title(),
                viewport: page.viewportSize(),
                timestamp: new Date().toISOString(),
                testTitle: testInfo.title,
                testFile: testInfo.file,
                duration: testInfo.duration,
                error: testInfo.error?.message,
            };

            await allure.attachment(
                'Page State on Failure',
                JSON.stringify(pageState, null, 2),
                'application/json'
            );
        } catch (error) {
            logger.warn(`Failed to capture page state: ${error}`);
        }
    }
}

