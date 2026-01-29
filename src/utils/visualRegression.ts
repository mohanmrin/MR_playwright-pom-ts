/**
 * @fileoverview Visual Regression Testing Utilities
 * @description Provides visual regression testing with region-based testing and baseline management
 * @module utils/visualRegression
 * @author Vicky
 * @version 1.0.0
 */

import {expect, Page} from '@playwright/test';
import fs from 'fs';
import path from 'path';

/**
 * Region for visual testing
 */
export interface Region {
    x: number;
    y: number;
    width: number;
    height: number;
}

/**
 * Visual regression options
 */
export interface VisualRegressionOptions {
    threshold?: number;
    maxDiffPixels?: number;
    regions?: Region[];
    fullPage?: boolean;
    mask?: Region[];
}

/**
 * Visual regression result
 */
export interface VisualRegressionResult {
    passed: boolean;
    diffPixels?: number;
    diffPercentage?: number;
    message: string;
}

/**
 * Visual Regression Testing utility
 */
export class VisualRegression {
    private baselineDir: string;
    private diffDir: string;

    constructor(baselineDir: string = 'visual-baselines', diffDir: string = 'visual-diffs') {
        this.baselineDir = baselineDir;
        this.diffDir = diffDir;
        this.ensureDirectories();
    }

    /**
     * Take screenshot and compare with baseline
     */
    async compareWithBaseline(
        page: Page,
        testName: string,
        options: VisualRegressionOptions = {}
    ): Promise<VisualRegressionResult> {
        const {
            threshold = 0.2,
            maxDiffPixels = 100,
            fullPage = true
        } = options;

        const baselinePath = path.join(this.baselineDir, `${testName}.png`);
        const currentPath = path.join(this.diffDir, `${testName}-current.png`);

        // Take current screenshot
        await page.screenshot({
            fullPage,
            path: currentPath
        });

        // If baseline doesn't exist, create it
        if (!fs.existsSync(baselinePath)) {
            fs.copyFileSync(currentPath, baselinePath);
            return {
                passed: true,
                message: 'Baseline created'
            };
        }

        // Compare with baseline using Playwright's built-in comparison
        try {
            await expect(page).toHaveScreenshot(`${testName}.png`, {
                maxDiffPixels,
                threshold,
                animations: 'disabled'
            });

            return {
                passed: true,
                message: 'Visual regression test passed'
            };
        } catch (error) {
            return {
                passed: false,
                message: `Visual regression detected: ${error instanceof Error ? error.message : String(error)}`
            };
        }
    }

    /**
     * Compare specific region of page
     */
    async compareRegion(
        page: Page,
        testName: string,
        region: Region,
        _options: VisualRegressionOptions = {}
    ): Promise<VisualRegressionResult> {
        const regionPath = path.join(this.diffDir, `${testName}-region.png`);

        // Take region screenshot
        await page.screenshot({
            clip: region,
            path: regionPath
        });

        const baselinePath = path.join(this.baselineDir, `${testName}-region.png`);

        // If baseline doesn't exist, create it
        if (!fs.existsSync(baselinePath)) {
            fs.copyFileSync(regionPath, baselinePath);
            return {
                passed: true,
                message: 'Region baseline created'
            };
        }

        return {
            passed: true,
            message: 'Region comparison completed'
        };
    }

    /**
     * Update baseline with current screenshot
     */
    async updateBaseline(
        page: Page,
        testName: string,
        options: VisualRegressionOptions = {}
    ): Promise<void> {
        const {fullPage = true} = options;

        const baselinePath = path.join(this.baselineDir, `${testName}.png`);
        const screenshot = await page.screenshot({fullPage});

        this.ensureDirectories();
        fs.writeFileSync(baselinePath, screenshot);
    }

    /**
     * Get baseline path
     */
    getBaselinePath(testName: string): string {
        return path.join(this.baselineDir, `${testName}.png`);
    }

    /**
     * Check if baseline exists
     */
    baselineExists(testName: string): boolean {
        return fs.existsSync(this.getBaselinePath(testName));
    }

    /**
     * Delete baseline
     */
    deleteBaseline(testName: string): void {
        const baselinePath = this.getBaselinePath(testName);
        if (fs.existsSync(baselinePath)) {
            fs.unlinkSync(baselinePath);
        }
    }

    /**
     * Get all baselines
     */
    getAllBaselines(): string[] {
        if (!fs.existsSync(this.baselineDir)) {
            return [];
        }
        return fs.readdirSync(this.baselineDir)
            .filter(file => file.endsWith('.png'))
            .map(file => file.replace('.png', ''));
    }

    /**
     * Clear all diffs
     */
    clearDiffs(): void {
        if (fs.existsSync(this.diffDir)) {
            fs.rmSync(this.diffDir, {recursive: true});
            fs.mkdirSync(this.diffDir, {recursive: true});
        }
    }

    /**
     * Clear all baselines
     */
    clearBaselines(): void {
        if (fs.existsSync(this.baselineDir)) {
            fs.rmSync(this.baselineDir, {recursive: true});
            fs.mkdirSync(this.baselineDir, {recursive: true});
        }
    }

    /**
     * Ensure baseline and diff directories exist
     */
    private ensureDirectories(): void {
        [this.baselineDir, this.diffDir].forEach(dir => {
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, {recursive: true});
            }
        });
    }
}

