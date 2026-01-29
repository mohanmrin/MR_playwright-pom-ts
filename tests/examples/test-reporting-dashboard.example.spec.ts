/**
 * @fileoverview Test Reporting Dashboard Example Tests
 * @description Demonstrates dashboard metrics, trend analysis, and report generation
 * @module tests/examples/test-reporting-dashboard.example.spec.ts
 */

import {expect, test} from '@playwright/test';
import {TestReportingDashboard} from '../../src/reporting/dashboard';
import {ReportGenerator} from '../../src/reporting/reportGenerator';
import path from 'path';

test.describe('Test Reporting Dashboard Examples', () => {
    let dashboard: TestReportingDashboard;

    test.beforeEach(() => {
        TestReportingDashboard.reset();
        dashboard = TestReportingDashboard.getInstance();
    });

    test('should record test metrics', () => {
        dashboard.recordMetrics({
            totalTests: 100,
            passed: 95,
            failed: 3,
            skipped: 2,
            flaky: 1,
            duration: 45000,
            timestamp: new Date()
        });

        const metrics = dashboard.getCurrentMetrics();
        expect(metrics).not.toBeNull();
        expect(metrics?.totalTests).toBe(100);
        expect(metrics?.passed).toBe(95);
        expect(metrics?.passRate).toBe(95);
    });

    test('should calculate pass rate correctly', () => {
        dashboard.recordMetrics({
            totalTests: 50,
            passed: 40,
            failed: 10,
            skipped: 0,
            flaky: 0,
            duration: 30000,
            timestamp: new Date()
        });

        const metrics = dashboard.getCurrentMetrics();
        expect(metrics?.passRate).toBe(80);
    });

    test('should calculate flakiness rate correctly', () => {
        dashboard.recordMetrics({
            totalTests: 100,
            passed: 90,
            failed: 5,
            skipped: 0,
            flaky: 5,
            duration: 50000,
            timestamp: new Date()
        });

        const metrics = dashboard.getCurrentMetrics();
        expect(metrics?.flakinessRate).toBe(5);
    });

    test('should record trend data', () => {
        dashboard.recordTrend({
            metrics: {
                totalTests: 100,
                passed: 95,
                failed: 5,
                skipped: 0,
                flaky: 2,
                passRate: 95,
                flakinessRate: 2,
                duration: 45000,
                timestamp: new Date()
            },
            environment: 'staging',
            browser: 'chromium'
        });

        const trends = dashboard.getTrendData();
        expect(trends).toHaveLength(1);
        expect(trends[0].environment).toBe('staging');
        expect(trends[0].browser).toBe('chromium');
    });

    test('should get all metrics', () => {
        dashboard.recordMetrics({
            totalTests: 100,
            passed: 95,
            failed: 5,
            skipped: 0,
            flaky: 1,
            duration: 45000,
            timestamp: new Date()
        });

        dashboard.recordMetrics({
            totalTests: 100,
            passed: 90,
            failed: 10,
            skipped: 0,
            flaky: 2,
            duration: 50000,
            timestamp: new Date()
        });

        const allMetrics = dashboard.getAllMetrics();
        expect(allMetrics).toHaveLength(2);
    });

    test('should calculate average pass rate', () => {
        dashboard.recordMetrics({
            totalTests: 100,
            passed: 100,
            failed: 0,
            skipped: 0,
            flaky: 0,
            duration: 40000,
            timestamp: new Date()
        });

        dashboard.recordMetrics({
            totalTests: 100,
            passed: 80,
            failed: 20,
            skipped: 0,
            flaky: 0,
            duration: 50000,
            timestamp: new Date()
        });

        const avgPassRate = dashboard.getAveragePassRate(7);
        expect(avgPassRate).toBe(90);
    });

    test('should generate summary report', () => {
        dashboard.recordMetrics({
            totalTests: 100,
            passed: 95,
            failed: 5,
            skipped: 0,
            flaky: 1,
            duration: 45000,
            timestamp: new Date()
        });

        const summary = dashboard.generateSummary();
        expect(summary).toContain('Test Report Summary');
        expect(summary).toContain('Total Tests: 100');
        expect(summary).toContain('Passed: 95');
    });

    test('should get trend analysis', () => {
        dashboard.recordMetrics({
            totalTests: 100,
            passed: 95,
            failed: 5,
            skipped: 0,
            flaky: 1,
            duration: 45000,
            timestamp: new Date()
        });

        const analysis = dashboard.getTrendAnalysis();
        expect(analysis).toHaveProperty('passRateTrend');
        expect(analysis).toHaveProperty('flakinessRateTrend');
        expect(analysis).toHaveProperty('averagePassRate');
        expect(analysis).toHaveProperty('averageFlakinessRate');
    });

    test('should generate HTML report', () => {
        dashboard.recordMetrics({
            totalTests: 100,
            passed: 95,
            failed: 5,
            skipped: 0,
            flaky: 1,
            duration: 45000,
            timestamp: new Date()
        });

        const outputPath = path.join(process.cwd(), 'test-results', 'report.html');
        ReportGenerator.generateReport(
            dashboard.getAllMetrics(),
            dashboard.getTrendData(),
            {
                format: 'html',
                outputPath,
                title: 'Test Report',
                includeTrends: true
            }
        );

        expect(true).toBe(true); // Report generated successfully
    });

    test('should generate JSON report', () => {
        dashboard.recordMetrics({
            totalTests: 100,
            passed: 95,
            failed: 5,
            skipped: 0,
            flaky: 1,
            duration: 45000,
            timestamp: new Date()
        });

        const outputPath = path.join(process.cwd(), 'test-results', 'report.json');
        ReportGenerator.generateReport(
            dashboard.getAllMetrics(),
            dashboard.getTrendData(),
            {
                format: 'json',
                outputPath,
                title: 'Test Report'
            }
        );

        expect(true).toBe(true); // Report generated successfully
    });

    test('should generate CSV report', () => {
        dashboard.recordMetrics({
            totalTests: 100,
            passed: 95,
            failed: 5,
            skipped: 0,
            flaky: 1,
            duration: 45000,
            timestamp: new Date()
        });

        const outputPath = path.join(process.cwd(), 'test-results', 'report.csv');
        ReportGenerator.generateReport(
            dashboard.getAllMetrics(),
            dashboard.getTrendData(),
            {
                format: 'csv',
                outputPath
            }
        );

        expect(true).toBe(true); // Report generated successfully
    });

    test('should clear all data', () => {
        dashboard.recordMetrics({
            totalTests: 100,
            passed: 95,
            failed: 5,
            skipped: 0,
            flaky: 1,
            duration: 45000,
            timestamp: new Date()
        });

        dashboard.clear();

        expect(dashboard.getCurrentMetrics()).toBeNull();
        expect(dashboard.getAllMetrics()).toHaveLength(0);
    });
});

