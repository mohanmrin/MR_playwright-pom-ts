/**
 * @fileoverview Report Generator for Custom Test Reports
 * @description Generates reports in multiple formats (HTML, JSON, CSV)
 * @module reporting/reportGenerator
 * @author Vicky
 * @version 1.0.0
 */

import fs from 'fs';
import path from 'path';
import {TestMetrics, TrendData} from './dashboard';

/**
 * Report format type
 */
type ReportFormat = 'html' | 'json' | 'csv';

/**
 * Report generation options
 */
interface ReportOptions {
    format: ReportFormat;
    outputPath: string;
    title?: string;
    includeCharts?: boolean;
    includeTrends?: boolean;
}

/**
 * Report Generator for creating custom test reports
 */
export class ReportGenerator {
    /**
     * Generate HTML report
     */
    static generateHtmlReport(
        metrics: TestMetrics[],
        trends: TrendData[],
        options: ReportOptions
    ): void {
        const current = metrics[metrics.length - 1];
        if (!current) return;

        const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${options.title || 'Test Report'}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
    .container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
    h1 { color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px; }
    .metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin: 20px 0; }
    .metric-card { background: #f9f9f9; padding: 15px; border-radius: 5px; border-left: 4px solid #007bff; }
    .metric-value { font-size: 24px; font-weight: bold; color: #007bff; }
    .metric-label { font-size: 12px; color: #666; margin-top: 5px; }
    .pass { border-left-color: #28a745; }
    .pass .metric-value { color: #28a745; }
    .fail { border-left-color: #dc3545; }
    .fail .metric-value { color: #dc3545; }
    .summary { background: #f0f0f0; padding: 15px; border-radius: 5px; margin: 20px 0; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
    th { background: #007bff; color: white; }
    tr:hover { background: #f5f5f5; }
  </style>
</head>
<body>
  <div class="container">
    <h1>${options.title || 'Test Report'}</h1>
    
    <div class="summary">
      <p><strong>Generated:</strong> ${new Date().toISOString()}</p>
      <p><strong>Total Tests:</strong> ${current.totalTests}</p>
    </div>

    <h2>Test Metrics</h2>
    <div class="metrics">
      <div class="metric-card pass">
        <div class="metric-value">${current.passed}</div>
        <div class="metric-label">Passed (${current.passRate.toFixed(2)}%)</div>
      </div>
      <div class="metric-card fail">
        <div class="metric-value">${current.failed}</div>
        <div class="metric-label">Failed</div>
      </div>
      <div class="metric-card">
        <div class="metric-value">${current.skipped}</div>
        <div class="metric-label">Skipped</div>
      </div>
      <div class="metric-card">
        <div class="metric-value">${current.flaky}</div>
        <div class="metric-label">Flaky (${current.flakinessRate.toFixed(2)}%)</div>
      </div>
      <div class="metric-card">
        <div class="metric-value">${(current.duration / 1000).toFixed(2)}s</div>
        <div class="metric-label">Duration</div>
      </div>
    </div>

    ${options.includeTrends && trends.length > 0 ? `
    <h2>Trend Data</h2>
    <table>
      <thead>
        <tr>
          <th>Date</th>
          <th>Environment</th>
          <th>Browser</th>
          <th>Pass Rate</th>
          <th>Flakiness Rate</th>
        </tr>
      </thead>
      <tbody>
        ${trends.slice(-10).map(t => `
        <tr>
          <td>${t.date.toISOString()}</td>
          <td>${t.environment}</td>
          <td>${t.browser}</td>
          <td>${t.metrics.passRate.toFixed(2)}%</td>
          <td>${t.metrics.flakinessRate.toFixed(2)}%</td>
        </tr>
        `).join('')}
      </tbody>
    </table>
    ` : ''}
  </div>
</body>
</html>
    `.trim();

        this.ensureDirectory(options.outputPath);
        fs.writeFileSync(options.outputPath, html, 'utf-8');
    }

    /**
     * Generate JSON report
     */
    static generateJsonReport(
        metrics: TestMetrics[],
        trends: TrendData[],
        options: ReportOptions
    ): void {
        const report = {
            title: options.title || 'Test Report',
            generated: new Date().toISOString(),
            currentMetrics: metrics[metrics.length - 1] || null,
            allMetrics: metrics,
            trends: options.includeTrends ? trends : [],
            summary: {
                totalRuns: metrics.length,
                averagePassRate: metrics.length > 0
                    ? metrics.reduce((sum, m) => sum + m.passRate, 0) / metrics.length
                    : 0,
                averageFlakinessRate: metrics.length > 0
                    ? metrics.reduce((sum, m) => sum + m.flakinessRate, 0) / metrics.length
                    : 0
            }
        };

        this.ensureDirectory(options.outputPath);
        fs.writeFileSync(options.outputPath, JSON.stringify(report, null, 2), 'utf-8');
    }

    /**
     * Generate CSV report
     */
    static generateCsvReport(
        metrics: TestMetrics[],
        _trends: TrendData[],
        options: ReportOptions
    ): void {
        const headers = ['Timestamp', 'Total', 'Passed', 'Failed', 'Skipped', 'Flaky', 'Pass Rate', 'Flakiness Rate', 'Duration'];
        const rows = metrics.map(m => [
            m.timestamp.toISOString(),
            m.totalTests,
            m.passed,
            m.failed,
            m.skipped,
            m.flaky,
            m.passRate.toFixed(2),
            m.flakinessRate.toFixed(2),
            m.duration
        ]);

        const csv = [headers, ...rows].map(row => row.join(',')).join('\n');

        this.ensureDirectory(options.outputPath);
        fs.writeFileSync(options.outputPath, csv, 'utf-8');
    }

    /**
     * Generate report in specified format
     */
    static generateReport(
        metrics: TestMetrics[],
        trends: TrendData[],
        options: ReportOptions
    ): void {
        switch (options.format) {
            case 'html':
                this.generateHtmlReport(metrics, trends, options);
                break;
            case 'json':
                this.generateJsonReport(metrics, trends, options);
                break;
            case 'csv':
                this.generateCsvReport(metrics, trends, options);
                break;
            default:
                throw new Error(`Unsupported report format: ${options.format}`);
        }
    }

    /**
     * Ensure directory exists
     */
    private static ensureDirectory(filePath: string): void {
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, {recursive: true});
        }
    }
}

