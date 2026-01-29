/**
 * Example: Flakiness Detection
 * Demonstrates test flakiness tracking and reporting
 */

import {expect, test} from '@playwright/test';
import {FlakinessDetector} from '../../src/utils/flakinessDetector';

test.describe('Flakiness Detector Examples', () => {
    let detector: FlakinessDetector;

    test.beforeEach(() => {
        detector = new FlakinessDetector();
    });

    test('should record test results', () => {
        detector.recordResult('test-1', true, 100);
        detector.recordResult('test-1', false, 150);
        detector.recordResult('test-1', true, 120);

        const metrics = detector.getMetrics('test-1');

        expect(metrics).toBeTruthy();
        expect(metrics?.totalRuns).toBe(3);
        expect(metrics?.passCount).toBe(2);
        expect(metrics?.failCount).toBe(1);
    });

    test('should calculate pass rate', () => {
        detector.recordResult('test-2', true);
        detector.recordResult('test-2', true);
        detector.recordResult('test-2', false);

        const metrics = detector.getMetrics('test-2');

        expect(metrics?.passRate).toBeCloseTo(0.667, 2);
    });

    test('should calculate average duration', () => {
        detector.recordResult('test-3', true, 100);
        detector.recordResult('test-3', true, 200);
        detector.recordResult('test-3', true, 300);

        const metrics = detector.getMetrics('test-3');

        expect(metrics?.avgDuration).toBe(200);
    });

    test('should identify flaky tests', () => {
        for (let i = 0; i < 5; i++) {
            detector.recordResult('stable-test', true);
        }

        detector.recordResult('flaky-test', true);
        detector.recordResult('flaky-test', false);
        detector.recordResult('flaky-test', true);
        detector.recordResult('flaky-test', false);

        const flaky = detector.getFlakyTests();

        expect(flaky.length).toBeGreaterThan(0);
        expect(flaky.some(t => t.testName === 'flaky-test')).toBe(true);
    });

    test('should get all metrics', () => {
        detector.recordResult('test-a', true);
        detector.recordResult('test-b', false);
        detector.recordResult('test-c', true);

        const allMetrics = detector.getAllMetrics();

        expect(allMetrics.length).toBe(3);
    });

    test('should get test history', () => {
        detector.recordResult('test-history', true, 100);
        detector.recordResult('test-history', false, 150);
        detector.recordResult('test-history', true, 120);

        const history = detector.getHistory('test-history');

        expect(history.length).toBe(3);
        expect(history[0].passed).toBe(true);
        expect(history[1].passed).toBe(false);
    });

    test('should generate flakiness report', () => {
        detector.recordResult('test-1', true);
        detector.recordResult('test-1', false);
        detector.recordResult('test-2', true);

        const report = detector.generateReport();

        expect(report).toContain('Flakiness Detection Report');
        expect(report).toContain('Total Tests');
        expect(report).toContain('Flaky Tests');
    });

    test('should export metrics as JSON', () => {
        detector.recordResult('test-json', true);
        detector.recordResult('test-json', false);

        const json = detector.exportAsJson();
        const parsed = JSON.parse(json);

        expect(Array.isArray(parsed)).toBe(true);
        expect(parsed[0].testName).toBe('test-json');
    });

    test('should export metrics as CSV', () => {
        detector.recordResult('test-csv', true);
        detector.recordResult('test-csv', false);

        const csv = detector.exportAsCsv();

        expect(csv).toContain('Test Name');
        expect(csv).toContain('test-csv');
        expect(csv).toContain('Pass Rate');
    });

    test('should track test count', () => {
        detector.recordResult('test-1', true);
        detector.recordResult('test-2', true);
        detector.recordResult('test-3', false);

        expect(detector.getTotalTestCount()).toBe(3);
    });

    test('should clear all results', () => {
        detector.recordResult('test-1', true);
        detector.recordResult('test-2', false);

        expect(detector.getTotalTestCount()).toBe(2);

        detector.clear();

        expect(detector.getTotalTestCount()).toBe(0);
    });

    test('should calculate flakiness score', () => {
        for (let i = 0; i < 5; i++) {
            detector.recordResult('stable', true);
        }

        detector.recordResult('flaky', true);
        detector.recordResult('flaky', false);

        const stableMetrics = detector.getMetrics('stable')!;
        const flakyMetrics = detector.getMetrics('flaky')!;

        expect(flakyMetrics.flakinessScore).toBeGreaterThan(stableMetrics.flakinessScore);
    });
});
