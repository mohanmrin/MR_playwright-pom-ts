/**
 * Flakiness Detection & Reporting Utility
 */
export interface TestResult {
    testName: string;
    passed: boolean;
    duration: number;
    timestamp: Date;
    error?: string;
}

export interface FlakinessMetrics {
    testName: string;
    totalRuns: number;
    passCount: number;
    failCount: number;
    passRate: number;
    flakinessScore: number;
    avgDuration: number;
    lastRun: Date;
}

export class FlakinessDetector {
    private results: Map<string, TestResult[]> = new Map();

    recordResult(testName: string, passed: boolean, duration: number = 0, error?: string): void {
        if (!this.results.has(testName)) this.results.set(testName, []);
        this.results.get(testName)!.push({testName, passed, duration, timestamp: new Date(), error});
    }

    getMetrics(testName: string): FlakinessMetrics | null {
        const testResults = this.results.get(testName);
        if (!testResults || testResults.length === 0) return null;
        const passCount = testResults.filter(r => r.passed).length;
        const failCount = testResults.length - passCount;
        const passRate = passCount / testResults.length;
        const avgDuration = testResults.reduce((sum, r) => sum + r.duration, 0) / testResults.length;
        const flakinessScore = 100 - Math.abs(passRate - 0.5) * 2 * 100;
        return {
            testName,
            totalRuns: testResults.length,
            passCount,
            failCount,
            passRate,
            flakinessScore,
            avgDuration,
            lastRun: testResults[testResults.length - 1].timestamp
        };
    }

    getFlakyTests(): FlakinessMetrics[] {
        const flaky: FlakinessMetrics[] = [];
        for (const [testName] of this.results) {
            const metrics = this.getMetrics(testName);
            if (metrics && metrics.passRate > 0.1 && metrics.passRate < 0.9) flaky.push(metrics);
        }
        return flaky.sort((a, b) => b.flakinessScore - a.flakinessScore);
    }

    getAllMetrics(): FlakinessMetrics[] {
        const metrics: FlakinessMetrics[] = [];
        for (const [testName] of this.results) {
            const metric = this.getMetrics(testName);
            if (metric) metrics.push(metric);
        }
        return metrics.sort((a, b) => b.flakinessScore - a.flakinessScore);
    }

    getHistory(testName: string): TestResult[] {
        return this.results.get(testName) || [];
    }

    generateReport(): string {
        const flaky = this.getFlakyTests();
        const all = this.getAllMetrics();
        let report = `Flakiness Detection Report\nTotal Tests: ${all.length}\nFlaky Tests: ${flaky.length}\n`;
        if (flaky.length > 0) {
            flaky.forEach((metric, index) => {
                report += `${index + 1}. ${metric.testName} - Pass Rate: ${(metric.passRate * 100).toFixed(1)}%\n`;
            });
        }
        return report;
    }

    exportAsJson(): string {
        return JSON.stringify(this.getAllMetrics(), null, 2);
    }

    exportAsCsv(): string {
        const metrics = this.getAllMetrics();
        let csv = 'Test Name,Total Runs,Pass Count,Fail Count,Pass Rate,Flakiness Score,Avg Duration\n';
        metrics.forEach(metric => {
            csv += `"${metric.testName}",${metric.totalRuns},${metric.passCount},${metric.failCount},${(metric.passRate * 100).toFixed(1)}%,${metric.flakinessScore.toFixed(1)},${metric.avgDuration.toFixed(0)}\n`;
        });
        return csv;
    }

    clear(): void {
        this.results.clear();
    }

    getTotalTestCount(): number {
        return this.results.size;
    }
}


