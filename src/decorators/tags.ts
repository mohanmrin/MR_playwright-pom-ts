/**
 * Test Tagging System
 * Provides decorators and utilities for tagging tests
 */

/**
 * Standard test tags
 */
export const TAGS = {
  SMOKE: '@smoke',
  REGRESSION: '@regression',
  CRITICAL: '@critical',
  SLOW: '@slow',
  FLAKY: '@flaky',
  SKIP: '@skip',
  FOCUS: '@focus',
  E2E: '@e2e',
  API: '@api',
  VISUAL: '@visual',
  ACCESSIBILITY: '@accessibility',
  MOBILE: '@mobile',
  DESKTOP: '@desktop',
  PERFORMANCE: '@performance',
  SECURITY: '@security',
  INTEGRATION: '@integration',
  UNIT: '@unit',
  SANITY: '@sanity',
  BETA: '@beta',
  DEPRECATED: '@deprecated'
};

/**
 * Test tag metadata
 */
export interface TestTagMetadata {
  tags: string[];
  priority?: 'critical' | 'high' | 'medium' | 'low';
  timeout?: number;
  retries?: number;
  description?: string;
}

/**
 * Decorator to add tags to a test
 * @param tags - Tags to add
 * @returns Decorator function
 */
export function withTags(...tags: string[]) {
  return (_target: any, _propertyKey: string, descriptor: PropertyDescriptor) => {
    if (!descriptor.value.tags) {
      descriptor.value.tags = [];
    }
    descriptor.value.tags.push(...tags);
    return descriptor;
  };
}

/**
 * Decorator to mark a test as critical
 * @returns Decorator function
 */
export function critical() {
  return withTags(TAGS.CRITICAL);
}

/**
 * Decorator to mark a test as smoke test
 * @returns Decorator function
 */
export function smoke() {
  return withTags(TAGS.SMOKE);
}

/**
 * Decorator to mark a test as regression test
 * @returns Decorator function
 */
export function regression() {
  return withTags(TAGS.REGRESSION);
}

/**
 * Decorator to mark a test as slow
 * @returns Decorator function
 */
export function slow() {
  return withTags(TAGS.SLOW);
}

/**
 * Decorator to mark a test as flaky
 * @returns Decorator function
 */
export function flaky() {
  return withTags(TAGS.FLAKY);
}

/**
 * Decorator to mark a test as mobile
 * @returns Decorator function
 */
export function mobile() {
  return withTags(TAGS.MOBILE);
}

/**
 * Decorator to mark a test as desktop
 * @returns Decorator function
 */
export function desktop() {
  return withTags(TAGS.DESKTOP);
}

/**
 * Decorator to mark a test as API test
 * @returns Decorator function
 */
export function api() {
  return withTags(TAGS.API);
}

/**
 * Decorator to mark a test as E2E test
 * @returns Decorator function
 */
export function e2e() {
  return withTags(TAGS.E2E);
}

/**
 * Decorator to mark a test as visual test
 * @returns Decorator function
 */
export function visual() {
  return withTags(TAGS.VISUAL);
}

/**
 * Decorator to mark a test as accessibility test
 * @returns Decorator function
 */
export function accessibility() {
  return withTags(TAGS.ACCESSIBILITY);
}

/**
 * Decorator to mark a test as performance test
 * @returns Decorator function
 */
export function performance() {
  return withTags(TAGS.PERFORMANCE);
}

/**
 * Decorator to mark a test as security test
 * @returns Decorator function
 */
export function security() {
  return withTags(TAGS.SECURITY);
}

/**
 * Decorator to mark a test as integration test
 * @returns Decorator function
 */
export function integration() {
  return withTags(TAGS.INTEGRATION);
}

/**
 * Decorator to mark a test as unit test
 * @returns Decorator function
 */
export function unit() {
  return withTags(TAGS.UNIT);
}

/**
 * Decorator to mark a test as sanity test
 * @returns Decorator function
 */
export function sanity() {
  return withTags(TAGS.SANITY);
}

/**
 * Decorator to mark a test as beta
 * @returns Decorator function
 */
export function beta() {
  return withTags(TAGS.BETA);
}

/**
 * Decorator to mark a test as deprecated
 * @returns Decorator function
 */
export function deprecated() {
  return withTags(TAGS.DEPRECATED);
}

/**
 * Get all available tags
 * @returns Array of all available tags
 */
export function getAllTags(): string[] {
  return Object.values(TAGS);
}

/**
 * Get tag description
 * @param tag - Tag to get description for
 * @returns Description of the tag
 */
export function getTagDescription(tag: string): string {
  const descriptions: Record<string, string> = {
    [TAGS.SMOKE]: 'Quick smoke tests to verify basic functionality',
    [TAGS.REGRESSION]: 'Regression tests to ensure no functionality is broken',
    [TAGS.CRITICAL]: 'Critical tests that must pass',
    [TAGS.SLOW]: 'Tests that take longer to execute',
    [TAGS.FLAKY]: 'Tests that are known to be flaky',
    [TAGS.SKIP]: 'Tests to skip',
    [TAGS.FOCUS]: 'Tests to focus on',
    [TAGS.E2E]: 'End-to-end tests',
    [TAGS.API]: 'API tests',
    [TAGS.VISUAL]: 'Visual regression tests',
    [TAGS.ACCESSIBILITY]: 'Accessibility tests',
    [TAGS.MOBILE]: 'Mobile device tests',
    [TAGS.DESKTOP]: 'Desktop browser tests',
    [TAGS.PERFORMANCE]: 'Performance tests',
    [TAGS.SECURITY]: 'Security tests',
    [TAGS.INTEGRATION]: 'Integration tests',
    [TAGS.UNIT]: 'Unit tests',
    [TAGS.SANITY]: 'Sanity tests',
    [TAGS.BETA]: 'Beta feature tests',
    [TAGS.DEPRECATED]: 'Deprecated feature tests'
  };
  return descriptions[tag] || 'Unknown tag';
}

