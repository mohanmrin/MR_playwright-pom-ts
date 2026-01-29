/**
 * @fileoverview Test Reporting Dashboard
 * @description Provides real-time test metrics, trend analysis, and custom reporting
 * @module reporting/dashboard
 * @author Vicky
 * @version 1.0.0
 */

/**
 * Test result metrics
 */
export interface TestMetrics {
    totalTests: number;
    passed: number;
    failed: number;
    skipped: number;
    flaky: number;
    duration: number;
    passRate: number;
    flakinessRate: number;
    timestamp: Date;
}

/**
 * Test trend data
 */
export interface TrendData {
    date: Date;
    metrics: TestMetrics;
    environment: string;
    browser: string;
}

/**
 * Dashboard configuration
 */
interface DashboardConfig {
    maxTrendDays?: number;
    enableRealTime?: boolean;
    enableHistoricalData?: boolean;
    reportFormats?: ('html' | 'json' | 'csv')[];
}

/**
 * Test Reporting Dashboard for real-time metrics and trend analysis
 */
export class TestReportingDashboard {
    private static instance: TestReportingDashboard;
    private metrics: TestMetrics[] = [];
    private trends: TrendData[] = [];
    private config: DashboardConfig;
    private currentMetrics: TestMetrics | null = null;

    private constructor(config: DashboardConfig = {}) {
        this.config = {
            maxTrendDays: 30,
            enableRealTime: true,
            enableHistoricalData: true,
            reportFormats: ['html', 'json'],
            ...config
        };
    }

    /**
     * Get singleton instance
     */
    static getInstance(config?: DashboardConfig): TestReportingDashboard {
        if (!TestReportingDashboard.instance) {
            TestReportingDashboard.instance = new TestReportingDashboard(config);
        }
        return TestReportingDashboard.instance;
    }

    /**
     * Reset singleton
     */
    static reset(): void {
        TestReportingDashboard.instance = null as any;
    }

    /**
     * Record test metrics
     */
    recordMetrics(metrics: Omit<TestMetrics, 'passRate' | 'flakinessRate'>): void {
        const passRate = metrics.totalTests > 0 ? (metrics.passed / metrics.totalTests) * 100 : 0;
        const flakinessRate = metrics.totalTests > 0 ? (metrics.flaky / metrics.totalTests) * 100 : 0;

        const fullMetrics: TestMetrics = {
            ...metrics,
            passRate,
            flakinessRate,
            timestamp: new Date()
        };

        this.metrics.push(fullMetrics);
        this.currentMetrics = fullMetrics;
    }

    /**
     * Record trend data
     */
    recordTrend(data: Omit<TrendData, 'date'>): void {
        this.trends.push({
            ...data,
            date: new Date()
        });

        // Keep only recent trends
        const maxDays = this.config.maxTrendDays || 30;
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - maxDays);
        this.trends = this.trends.filter(t => t.date > cutoffDate);
    }

    /**
     * Get current metrics
     */
    getCurrentMetrics(): TestMetrics | null {
        return this.currentMetrics;
    }

    /**
     * Get all metrics
     */
    getAllMetrics(): TestMetrics[] {
        return [...this.metrics];
    }

    /**
     * Get trend data
     */
    getTrendData(): TrendData[] {
        return [...this.trends];
    }

    /**
     * Get average pass rate over time
     */
    getAveragePassRate(days: number = 7): number {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);

        const recentMetrics = this.metrics.filter(m => m.timestamp > cutoffDate);
        if (recentMetrics.length === 0) return 0;

        const totalPassRate = recentMetrics.reduce((sum, m) => sum + m.passRate, 0);
        return totalPassRate / recentMetrics.length;
    }

    /**
     * Get average flakiness rate over time
     */
    getAverageFlakinessRate(days: number = 7): number {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);

        const recentMetrics = this.metrics.filter(m => m.timestamp > cutoffDate);
        if (recentMetrics.length === 0) return 0;

        const totalFlakinessRate = recentMetrics.reduce((sum, m) => sum + m.flakinessRate, 0);
        return totalFlakinessRate / recentMetrics.length;
    }

    /**
     * Get trend analysis
     */
    getTrendAnalysis(): {
        passRateTrend: 'improving' | 'declining' | 'stable';
        flakinessRateTrend: 'improving' | 'declining' | 'stable';
        averagePassRate: number;
        averageFlakinessRate: number;
    } {
        const week1PassRate = this.getAveragePassRate(7);
        const week2PassRate = this.getAveragePassRate(14);

        const week1FlakinessRate = this.getAverageFlakinessRate(7);
        const week2FlakinessRate = this.getAverageFlakinessRate(14);

        const passRateTrend = week1PassRate > week2PassRate + 2 ? 'improving' :
            week1PassRate < week2PassRate - 2 ? 'declining' : 'stable';

        const flakinessRateTrend = week1FlakinessRate < week2FlakinessRate - 2 ? 'improving' :
            week1FlakinessRate > week2FlakinessRate + 2 ? 'declining' : 'stable';

        return {
            passRateTrend,
            flakinessRateTrend,
            averagePassRate: week1PassRate,
            averageFlakinessRate: week1FlakinessRate
        };
    }

    /**
     * Generate summary report
     */
    generateSummary(): string {
        const current = this.currentMetrics;
        if (!current) return 'No metrics recorded';

        return `
Test Report Summary
===================
Total Tests: ${current.totalTests}
Passed: ${current.passed} (${current.passRate.toFixed(2)}%)
Failed: ${current.failed}
Skipped: ${current.skipped}
Flaky: ${current.flaky} (${current.flakinessRate.toFixed(2)}%)
Duration: ${current.duration}ms
Timestamp: ${current.timestamp.toISOString()}
    `.trim();
    }

    /**
     * Clear all data
     */
    clear(): void {
        this.metrics = [];
        this.trends = [];
        this.currentMetrics = null;
    }
}

