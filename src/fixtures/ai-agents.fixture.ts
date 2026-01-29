/**
 * @fileoverview AI Agents Test Fixtures for Playwright
 * @description Extended fixtures for AI-powered test generation and execution.
 * @module fixtures/ai-agents.fixture
 * @author Vicky
 * @version 1.0.0
 *
 * @description
 * These fixtures provide utilities for:
 * - AI agent test generation
 * - Accessibility snapshot capture
 * - Element discovery and locator generation
 * - Test healing and repair
 *
 * @see https://playwright.dev/docs/test-agents
 */

import {expect, test as base} from '@playwright/test';
import {HomePage} from '../pages/HomePage';
import {Logger} from '../utils/logger';
import {TestDataManager} from '../utils/testData';

/**
 * Accessibility snapshot for AI agents
 *
 * @interface AccessibilitySnapshot
 * @property {string} role - ARIA role of the element
 * @property {string} name - Accessible name
 * @property {string} [value] - Current value
 * @property {string} [description] - Accessible description
 * @property {AccessibilitySnapshot[]} [children] - Child elements
 */
export interface AccessibilitySnapshot {
    role: string;
    name: string;
    value?: string;
    description?: string;
    children?: AccessibilitySnapshot[];
}

/**
 * Element discovery result
 *
 * @interface DiscoveredElement
 * @property {string} role - ARIA role of the element
 * @property {string} name - Element name or label
 * @property {string} locator - Playwright locator string
 * @property {boolean} isInteractive - Whether element is interactive
 * @property {Object} [boundingBox] - Element bounding box
 */
export interface DiscoveredElement {
    role: string;
    name: string;
    locator: string;
    isInteractive: boolean;
    boundingBox?: { x: number; y: number; width: number; height: number };
}

/**
 * AI Agent fixtures type definition
 *
 * @typedef {Object} AIAgentFixtures
 * @property {HomePage} homePage - Home page object
 * @property {Logger} logger - Logger instance
 * @property {TestDataManager} testData - Test data manager
 * @property {Function} captureSnapshot - Capture accessibility snapshot
 * @property {Function} discoverElements - Discover interactive elements
 * @property {Function} generateLocator - Generate locator from description
 * @property {Function} waitForStableState - Wait for page stability
 */
type AIAgentFixtures = {
    // Page Objects
    homePage: HomePage;

    // Utilities
    logger: Logger;
    testData: TestDataManager;

    // AI Agent helpers
    /** Returns YAML representation of the accessibility tree */
    captureSnapshot: () => Promise<string | null>;
    discoverElements: () => Promise<DiscoveredElement[]>;
    generateLocator: (description: string) => Promise<string | null>;
    waitForStableState: () => Promise<void>;
};

/**
 * Extended test with AI agent fixtures
 *
 * @description
 * Provides utilities for AI-powered test generation and execution.
 *
 * @example
 * import { test, expect } from './fixtures/ai-agents.fixture';
 *
 * test('discover elements', async ({ discoverElements }) => {
 *   const elements = await discoverElements();
 *   console.log('Found elements:', elements);
 * });
 */
export const test = base.extend<AIAgentFixtures>({
    /**
     * Home page fixture
     */
    homePage: async ({page}, use) => {
        const homePage = new HomePage(page);
        await use(homePage);
    },

    /**
     * Logger fixture
     */
    logger: async ({}, use, testInfo) => {
        const logger = new Logger(`AI-Agent: ${testInfo.title}`);
        await use(logger);
    },

    /**
     * Test data manager fixture
     */
    testData: async ({}, use) => {
        const testData = new TestDataManager();
        await use(testData);
    },

    /**
     * Capture accessibility snapshot for AI analysis
     * Returns the accessibility tree of the current page as YAML string
     */
    captureSnapshot: async ({page}, use) => {
        const captureSnapshot = async (): Promise<string | null> => {
            try {
                const snapshot = await page.locator('body').ariaSnapshot();
                return snapshot;
            } catch (error) {
                console.error('Failed to capture accessibility snapshot:', error);
                return null;
            }
        };
        await use(captureSnapshot);
    },

    /**
     * Discover interactive elements on the page
     * Useful for AI agents to understand available actions
     */
    discoverElements: async ({page}, use) => {
        const discoverElements = async (): Promise<DiscoveredElement[]> => {
            const elements: DiscoveredElement[] = [];

            // Find all interactive elements
            const interactiveRoles = ['button', 'link', 'textbox', 'checkbox', 'radio', 'combobox', 'listbox'];

            for (const role of interactiveRoles) {
                const locators = page.getByRole(role as any);
                const count = await locators.count();

                for (let i = 0; i < count; i++) {
                    const element = locators.nth(i);
                    const name = await element.getAttribute('aria-label') || await element.innerText().catch(() => '');
                    const box = await element.boundingBox();

                    elements.push({
                        role,
                        name: name.substring(0, 50),
                        locator: `page.getByRole('${role}').nth(${i})`,
                        isInteractive: true,
                        boundingBox: box || undefined,
                    });
                }
            }

            return elements;
        };
        await use(discoverElements);
    },

    /**
     * Generate a locator based on element description
     * AI agents can use this to find elements by natural language
     */
    generateLocator: async ({page}, use) => {
        const generateLocator = async (description: string): Promise<string | null> => {
            // Try different locator strategies
            const strategies = [
                () => page.getByRole('button', {name: new RegExp(description, 'i')}),
                () => page.getByRole('link', {name: new RegExp(description, 'i')}),
                () => page.getByText(new RegExp(description, 'i')),
                () => page.getByPlaceholder(new RegExp(description, 'i')),
                () => page.getByLabel(new RegExp(description, 'i')),
            ];

            for (const strategy of strategies) {
                try {
                    const locator = strategy();
                    if (await locator.count() > 0) {
                        return locator.toString();
                    }
                } catch {
                    continue;
                }
            }
            return null;
        };
        await use(generateLocator);
    },

    /**
     * Wait for the page to reach a stable state
     * Useful before taking snapshots or performing assertions
     */
    waitForStableState: async ({page}, use) => {
        const waitForStableState = async (): Promise<void> => {
            await page.waitForLoadState('networkidle');
            await page.waitForTimeout(100); // Small buffer for animations
        };
        await use(waitForStableState);
    },
});

export {expect};

