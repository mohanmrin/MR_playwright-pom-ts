/**
 * Performance Monitor Utility
 * Tracks and measures test execution performance metrics
 */

export interface PerformanceMetric {
    avg: number;
    min: number;
    max: number;
    count: number;
    total: number;
}

export class PerformanceMonitor {
    private metrics: Map<string, number[]> = new Map();
    private startTimes: Map<string, number> = new Map();

    /**
     * Measure the execution time of an async function
     * @param name - Name of the metric
     * @param fn - Async function to measure
     * @returns The result of the function
     */
    async measure<T>(name: string, fn: () => Promise<T>): Promise<T> {
        const start = performance.now();
        try {
            return await fn();
        } finally {
            const duration = performance.now() - start;
            this.recordMetric(name, duration);
        }
    }

    /**
     * Start measuring a named operation
     * @param name - Name of the operation
     */
    start(name: string): void {
        this.startTimes.set(name, performance.now());
    }

    /**
     * End measuring a named operation
     * @param name - Name of the operation
     * @returns Duration in milliseconds
     */
    end(name: string): number {
        const startTime = this.startTimes.get(name);
        if (!startTime) {
            throw new Error(`No start time found for metric: ${name}`);
        }
        const duration = performance.now() - startTime;
        this.recordMetric(name, duration);
        this.startTimes.delete(name);
        return duration;
    }

    /**
     * Get metrics for a specific operation
     * @param name - Name of the metric
     * @returns Metric statistics or null if not found
     */
    getMetric(name: string): PerformanceMetric | null {
        const durations = this.metrics.get(name);
        if (!durations || durations.length === 0) return null;

        const total = durations.reduce((a, b) => a + b, 0);
        return {
            avg: total / durations.length,
            min: Math.min(...durations),
            max: Math.max(...durations),
            count: durations.length,
            total
        };
    }

    /**
     * Get all metrics
     * @returns Object with all metrics
     */
    getAllMetrics(): Record<string, PerformanceMetric> {
        const report: Record<string, PerformanceMetric> = {};
        for (const [name] of this.metrics) {
            const metric = this.getMetric(name);
            if (metric) {
                report[name] = metric;
            }
        }
        return report;
    }

    /**
     * Get formatted performance report
     * @returns Formatted report string
     */
    getReport(): string {
        const metrics = this.getAllMetrics();
        if (Object.keys(metrics).length === 0) {
            return 'No metrics recorded';
        }

        let report = '\n=== Performance Report ===\n';
        for (const [name, metric] of Object.entries(metrics)) {
            report += `\n${name}:\n`;
            report += `  Average: ${metric.avg.toFixed(2)}ms\n`;
            report += `  Min: ${metric.min.toFixed(2)}ms\n`;
            report += `  Max: ${metric.max.toFixed(2)}ms\n`;
            report += `  Total: ${metric.total.toFixed(2)}ms\n`;
            report += `  Count: ${metric.count}\n`;
        }
        return report;
    }

    /**
     * Get slow operations (above threshold)
     * @param thresholdMs - Threshold in milliseconds
     * @returns Array of slow operations
     */
    getSlowOperations(thresholdMs: number = 1000): Array<{ name: string; metric: PerformanceMetric }> {
        const metrics = this.getAllMetrics();
        return Object.entries(metrics)
            .filter(([, metric]) => metric.avg > thresholdMs)
            .map(([name, metric]) => ({name, metric}));
    }

    /**
     * Clear all metrics
     */
    clear(): void {
        this.metrics.clear();
        this.startTimes.clear();
    }

    /**
     * Clear metrics for a specific operation
     * @param name - Name of the metric
     */
    clearMetric(name: string): void {
        this.metrics.delete(name);
        this.startTimes.delete(name);
    }

    /**
     * Export metrics as JSON
     * @returns JSON string of all metrics
     */
    exportAsJson(): string {
        return JSON.stringify(this.getAllMetrics(), null, 2);
    }

    /**
     * Export metrics as CSV
     * @returns CSV string of all metrics
     */
    exportAsCsv(): string {
        const metrics = this.getAllMetrics();
        let csv = 'Operation,Average(ms),Min(ms),Max(ms),Total(ms),Count\n';
        for (const [name, metric] of Object.entries(metrics)) {
            csv += `${name},${metric.avg.toFixed(2)},${metric.min.toFixed(2)},${metric.max.toFixed(2)},${metric.total.toFixed(2)},${metric.count}\n`;
        }
        return csv;
    }

    /**
     * Record a metric value
     * @param name - Name of the metric
     * @param duration - Duration in milliseconds
     */
    private recordMetric(name: string, duration: number): void {
        if (!this.metrics.has(name)) {
            this.metrics.set(name, []);
        }
        this.metrics.get(name)!.push(duration);
    }
}

