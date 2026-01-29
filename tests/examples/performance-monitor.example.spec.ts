/**
 * Example: Performance Monitor
 * Demonstrates performance tracking and metrics collection
 */

import {expect, test} from '@playwright/test';
import {PerformanceMonitor} from '../../src/utils/performanceMonitor';

test.describe('Performance Monitor Examples', () => {
    test('should measure operation execution time', async ({page}) => {
        const monitor = new PerformanceMonitor();

        // Measure navigation
        await monitor.measure('navigate', () => page.goto('http://todomvc.com/examples/react/'));

        // Measure adding a todo
        await monitor.measure('add-todo', async () => {
            const input = page.locator('.new-todo');
            await input.fill('Test Todo');
            await input.press('Enter');
        });

        // Get metrics
        const navMetric = monitor.getMetric('navigate');
        const addMetric = monitor.getMetric('add-todo');

        console.log('Navigation time:', navMetric?.avg.toFixed(2), 'ms');
        console.log('Add todo time:', addMetric?.avg.toFixed(2), 'ms');

        expect(navMetric).toBeTruthy();
        expect(addMetric).toBeTruthy();
    });

    test('should track multiple measurements', async ({page}) => {
        const monitor = new PerformanceMonitor();

        await page.goto('http://todomvc.com/examples/react/');

        const input = page.locator('.new-todo');

        // Add multiple todos and measure each
        for (let i = 1; i <= 3; i++) {
            await monitor.measure(`add-todo-${i}`, async () => {
                await input.fill(`Todo ${i}`);
                await input.press('Enter');
            });
        }

        // Get all metrics
        const allMetrics = monitor.getAllMetrics();
        console.log('All metrics:', allMetrics);

        expect(Object.keys(allMetrics).length).toBe(3);
    });

    test('should use start/end for manual timing', async ({page}) => {
        const monitor = new PerformanceMonitor();

        await page.goto('http://todomvc.com/examples/react/');

        // Manual timing
        monitor.start('manual-operation');

        const input = page.locator('.new-todo');
        await input.fill('Test Todo');
        await input.press('Enter');

        const duration = monitor.end('manual-operation');

        console.log('Manual operation took:', duration.toFixed(2), 'ms');
        expect(duration).toBeGreaterThan(0);
    });

    test('should identify slow operations', async ({page}) => {
        const monitor = new PerformanceMonitor();

        await page.goto('http://todomvc.com/examples/react/');

        // Simulate some operations
        await monitor.measure('fast-operation', async () => {
            await page.locator('.new-todo').focus();
        });

        await monitor.measure('slow-operation', async () => {
            const input = page.locator('.new-todo');
            for (let i = 0; i < 100; i++) {
                await input.fill(`Todo ${i}`);
            }
        });

        // Get slow operations (threshold: 100ms)
        const slowOps = monitor.getSlowOperations(100);
        console.log('Slow operations:', slowOps);

        expect(slowOps.length).toBeGreaterThan(0);
    });

    test('should generate performance report', async ({page}) => {
        const monitor = new PerformanceMonitor();

        await page.goto('http://todomvc.com/examples/react/');

        const input = page.locator('.new-todo');

        // Add multiple todos
        for (let i = 1; i <= 3; i++) {
            await monitor.measure('add-todo', async () => {
                await input.fill(`Todo ${i}`);
                await input.press('Enter');
            });
        }

        // Get formatted report
        const report = monitor.getReport();
        console.log(report);

        expect(report).toContain('Performance Report');
    });

    test('should export metrics as JSON', async ({page}) => {
        const monitor = new PerformanceMonitor();

        await page.goto('http://todomvc.com/examples/react/');

        await monitor.measure('operation-1', async () => {
            await page.locator('.new-todo').focus();
        });

        const json = monitor.exportAsJson();
        console.log('JSON export:', json);

        const parsed = JSON.parse(json);
        expect(parsed['operation-1']).toBeTruthy();
    });

    test('should export metrics as CSV', async ({page}) => {
        const monitor = new PerformanceMonitor();

        await page.goto('http://todomvc.com/examples/react/');

        await monitor.measure('operation-1', async () => {
            await page.locator('.new-todo').focus();
        });

        const csv = monitor.exportAsCsv();
        console.log('CSV export:', csv);

        expect(csv).toContain('Operation,Average');
    });

    test('should clear metrics', async ({page}) => {
        const monitor = new PerformanceMonitor();

        await page.goto('http://todomvc.com/examples/react/');

        await monitor.measure('operation-1', async () => {
            await page.locator('.new-todo').focus();
        });

        let metrics = monitor.getAllMetrics();
        expect(Object.keys(metrics).length).toBe(1);

        // Clear all metrics
        monitor.clear();

        metrics = monitor.getAllMetrics();
        expect(Object.keys(metrics).length).toBe(0);
    });

    test('should clear specific metric', async ({page}) => {
        const monitor = new PerformanceMonitor();

        await page.goto('http://todomvc.com/examples/react/');

        await monitor.measure('operation-1', async () => {
            await page.locator('.new-todo').focus();
        });

        await monitor.measure('operation-2', async () => {
            await page.locator('.new-todo').fill('test');
        });

        // Clear specific metric
        monitor.clearMetric('operation-1');

        const metrics = monitor.getAllMetrics();
        expect(metrics['operation-1']).toBeUndefined();
        expect(metrics['operation-2']).toBeTruthy();
    });
});

