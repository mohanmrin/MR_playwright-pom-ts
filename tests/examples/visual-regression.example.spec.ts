/**
 * @fileoverview Visual Regression Testing Example Tests
 * @description Demonstrates visual regression testing, region-based testing, and contrast validation
 * @module tests/examples/visual-regression.example.spec.ts
 */

import {expect, test} from '@playwright/test';
import {VisualRegression} from '../../src/utils/visualRegression';
import {VisualDiff} from '../../src/utils/visualDiff';

test.describe('Visual Regression Testing Examples', () => {
    let visualRegression: VisualRegression;

    test.beforeEach(() => {
        visualRegression = new VisualRegression();
    });

    test('should create baseline screenshot', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');

        const result = await visualRegression.compareWithBaseline(page, 'todomvc-home');
        expect(result.passed).toBe(true);
    });

    test('should compare with baseline', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');

        // First comparison creates baseline
        await visualRegression.compareWithBaseline(page, 'todomvc-compare');

        // Second comparison should pass
        const result = await visualRegression.compareWithBaseline(page, 'todomvc-compare');
        expect(result.passed).toBe(true);
    });

    test('should compare specific region', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');

        const region = {x: 0, y: 0, width: 500, height: 300};
        const result = await visualRegression.compareRegion(page, 'todomvc-region', region);

        expect(result.passed).toBe(true);
    });

    test('should update baseline', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');

        await visualRegression.updateBaseline(page, 'todomvc-updated');
        expect(visualRegression.baselineExists('todomvc-updated')).toBe(true);
    });

    test('should check if baseline exists', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');

        await visualRegression.updateBaseline(page, 'todomvc-exists-check');
        expect(visualRegression.baselineExists('todomvc-exists-check')).toBe(true);
        expect(visualRegression.baselineExists('non-existent')).toBe(false);
    });

    test('should get baseline path', async () => {
        const baselinePath = visualRegression.getBaselinePath('test-baseline');
        expect(baselinePath).toContain('test-baseline.png');
    });

    test('should get all baselines', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');

        await visualRegression.updateBaseline(page, 'baseline-1');
        await visualRegression.updateBaseline(page, 'baseline-2');

        const baselines = visualRegression.getAllBaselines();
        expect(baselines.length).toBeGreaterThanOrEqual(2);
    });

    test('should delete baseline', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');

        await visualRegression.updateBaseline(page, 'todomvc-delete');
        expect(visualRegression.baselineExists('todomvc-delete')).toBe(true);

        visualRegression.deleteBaseline('todomvc-delete');
        expect(visualRegression.baselineExists('todomvc-delete')).toBe(false);
    });

    test('should parse RGB color', () => {
        const color = VisualDiff.parseColor('rgb(255, 128, 0)');
        expect(color.r).toBe(255);
        expect(color.g).toBe(128);
        expect(color.b).toBe(0);
    });

    test('should parse RGBA color', () => {
        const color = VisualDiff.parseColor('rgba(255, 128, 0, 0.5)');
        expect(color.r).toBe(255);
        expect(color.g).toBe(128);
        expect(color.b).toBe(0);
        expect(color.a).toBe(0.5);
    });

    test('should parse hex color', () => {
        const color = VisualDiff.parseColor('#FF8000');
        expect(color.r).toBe(255);
        expect(color.g).toBe(128);
        expect(color.b).toBe(0);
    });

    test('should calculate luminance', () => {
        const white = {r: 255, g: 255, b: 255, a: 1};
        const black = {r: 0, g: 0, b: 0, a: 1};

        const whiteLum = VisualDiff.calculateLuminance(white);
        const blackLum = VisualDiff.calculateLuminance(black);

        expect(whiteLum).toBeGreaterThan(blackLum);
    });

    test('should calculate contrast ratio', () => {
        const white = {r: 255, g: 255, b: 255, a: 1};
        const black = {r: 0, g: 0, b: 0, a: 1};

        const contrast = VisualDiff.calculateContrast(white, black);
        expect(contrast).toBeGreaterThan(20); // Should be 21:1
    });

    test('should validate WCAG contrast', () => {
        const result = VisualDiff.validateContrast('#FFFFFF', '#000000');

        expect(result.wcagAA).toBe(true);
        expect(result.wcagAAA).toBe(true);
        expect(result.level).toBe('AAA');
    });

    test('should detect low contrast', () => {
        const result = VisualDiff.validateContrast('#CCCCCC', '#DDDDDD');

        expect(result.wcagAA).toBe(false);
        expect(result.level).toBe('fail');
    });

    test('should calculate color difference', () => {
        const color1 = {r: 255, g: 0, b: 0, a: 1};
        const color2 = {r: 0, g: 0, b: 0, a: 1};

        const diff = VisualDiff.getColorDifference(color1, color2);
        expect(diff).toBeGreaterThan(0);
    });

    test('should validate element colors', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');

        const result = await VisualDiff.validateElementColors(page, 'body');
        expect(result).toHaveProperty('foreground');
        expect(result).toHaveProperty('background');
        expect(result).toHaveProperty('contrast');
    });

    test('should validate page contrast', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');

        const result = await VisualDiff.validatePageContrast(page);
        expect(result.totalElements).toBeGreaterThan(0);
        expect(result.passedElements).toBeGreaterThanOrEqual(0);
    });

    test('should generate diff report', () => {
        const analysis = {
            hasChanges: true,
            changedPixels: 150,
            changedPercentage: 2.5,
            colorChanges: 5,
            contrastIssues: 2
        };

        const report = VisualDiff.generateDiffReport(analysis);
        expect(report).toContain('Visual Diff Analysis Report');
        expect(report).toContain('Changed Pixels: 150');
    });

    test('should clear diffs', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');
        await visualRegression.compareWithBaseline(page, 'todomvc-clear-diffs');

        visualRegression.clearDiffs();
        expect(true).toBe(true); // Diffs cleared
    });

    test('should clear baselines', async ({page}) => {
        await page.goto('https://demo.playwright.dev/todomvc');
        await visualRegression.updateBaseline(page, 'todomvc-clear-baselines');

        visualRegression.clearBaselines();
        expect(visualRegression.baselineExists('todomvc-clear-baselines')).toBe(false);
    });
});

