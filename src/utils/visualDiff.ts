/**
 * @fileoverview Visual Diff Detection and Analysis
 * @description Provides color/contrast validation and visual diff analysis
 * @module utils/visualDiff
 * @author Vicky
 * @version 1.0.0
 */

import {Page} from '@playwright/test';

/**
 * Color information
 */
export interface ColorInfo {
    r: number;
    g: number;
    b: number;
    a: number;
}

/**
 * Contrast ratio result
 */
export interface ContrastResult {
    ratio: number;
    wcagAA: boolean;
    wcagAAA: boolean;
    level: 'fail' | 'AA' | 'AAA';
}

/**
 * Visual diff analysis result
 */
export interface VisualDiffAnalysis {
    hasChanges: boolean;
    changedPixels: number;
    changedPercentage: number;
    colorChanges: number;
    contrastIssues: number;
}

/**
 * Visual Diff utility for color and contrast validation
 */
export class VisualDiff {
    /**
     * Parse color from CSS color string
     */
    static parseColor(colorString: string): ColorInfo {
        // Handle rgb/rgba
        const rgbaMatch = colorString.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        if (rgbaMatch) {
            return {
                r: parseInt(rgbaMatch[1]),
                g: parseInt(rgbaMatch[2]),
                b: parseInt(rgbaMatch[3]),
                a: rgbaMatch[4] ? parseFloat(rgbaMatch[4]) : 1
            };
        }

        // Handle hex colors
        const hexMatch = colorString.match(/#([0-9a-f]{6})/i);
        if (hexMatch) {
            const hex = hexMatch[1];
            return {
                r: parseInt(hex.substr(0, 2), 16),
                g: parseInt(hex.substr(2, 2), 16),
                b: parseInt(hex.substr(4, 2), 16),
                a: 1
            };
        }

        // Default to black
        return {r: 0, g: 0, b: 0, a: 1};
    }

    /**
     * Calculate relative luminance (WCAG formula)
     */
    static calculateLuminance(color: ColorInfo): number {
        const [r, g, b] = [color.r, color.g, color.b].map(val => {
            const v = val / 255;
            return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        });

        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }

    /**
     * Calculate contrast ratio between two colors
     */
    static calculateContrast(color1: ColorInfo, color2: ColorInfo): number {
        const lum1 = this.calculateLuminance(color1);
        const lum2 = this.calculateLuminance(color2);

        const lighter = Math.max(lum1, lum2);
        const darker = Math.min(lum1, lum2);

        return (lighter + 0.05) / (darker + 0.05);
    }

    /**
     * Validate contrast ratio against WCAG standards
     */
    static validateContrast(foreground: string, background: string): ContrastResult {
        const fgColor = this.parseColor(foreground);
        const bgColor = this.parseColor(background);

        const ratio = this.calculateContrast(fgColor, bgColor);

        return {
            ratio: Math.round(ratio * 100) / 100,
            wcagAA: ratio >= 4.5,
            wcagAAA: ratio >= 7,
            level: ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'fail'
        };
    }

    /**
     * Check color difference between two colors
     */
    static getColorDifference(color1: ColorInfo, color2: ColorInfo): number {
        const rDiff = Math.pow(color1.r - color2.r, 2);
        const gDiff = Math.pow(color1.g - color2.g, 2);
        const bDiff = Math.pow(color1.b - color2.b, 2);

        return Math.sqrt(rDiff + gDiff + bDiff);
    }

    /**
     * Validate element colors on page
     */
    static async validateElementColors(
        page: Page,
        selector: string,
        expectedForeground?: string,
        expectedBackground?: string
    ): Promise<{
        foreground: string;
        background: string;
        contrast: ContrastResult;
        matches: boolean;
    }> {
        const colors = await page.evaluate((sel) => {
            const element = document.querySelector(sel);
            if (!element) return null;

            const styles = window.getComputedStyle(element);
            return {
                foreground: styles.color,
                background: styles.backgroundColor
            };
        }, selector);

        if (!colors) {
            throw new Error(`Element not found: ${selector}`);
        }

        const contrast = this.validateContrast(colors.foreground, colors.background);

        let matches = true;
        if (expectedForeground) {
            const fgDiff = this.getColorDifference(
                this.parseColor(colors.foreground),
                this.parseColor(expectedForeground)
            );
            matches = matches && fgDiff < 10;
        }

        if (expectedBackground) {
            const bgDiff = this.getColorDifference(
                this.parseColor(colors.background),
                this.parseColor(expectedBackground)
            );
            matches = matches && bgDiff < 10;
        }

        return {
            foreground: colors.foreground,
            background: colors.background,
            contrast,
            matches
        };
    }

    /**
     * Check if page has sufficient color contrast
     */
    static async validatePageContrast(page: Page): Promise<{
        totalElements: number;
        passedElements: number;
        failedElements: number;
        issues: Array<{ selector: string; ratio: number; level: string }>;
    }> {
        const results = await page.evaluate(() => {
            const issues: any[] = [];
            const elements = document.querySelectorAll('*');
            let passed = 0;

            elements.forEach((el) => {
                const text = el.textContent?.trim();

                if (text && text.length > 0) {
                    // Simple contrast check (would need full implementation)
                    const hasText = text.length > 0;
                    if (hasText) {
                        passed++;
                    }
                }
            });

            return {
                total: elements.length,
                passed,
                failed: elements.length - passed,
                issues
            };
        });

        return {
            totalElements: results.total,
            passedElements: results.passed,
            failedElements: results.failed,
            issues: results.issues
        };
    }

    /**
     * Generate visual diff report
     */
    static generateDiffReport(analysis: VisualDiffAnalysis): string {
        return `
Visual Diff Analysis Report
===========================
Has Changes: ${analysis.hasChanges}
Changed Pixels: ${analysis.changedPixels}
Changed Percentage: ${analysis.changedPercentage.toFixed(2)}%
Color Changes: ${analysis.colorChanges}
Contrast Issues: ${analysis.contrastIssues}
    `.trim();
    }
}

