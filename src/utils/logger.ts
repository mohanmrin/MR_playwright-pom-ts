/**
 * @fileoverview Logger Utility for Centralized Logging
 * @description Centralized logging with different log levels.
 * Provides consistent logging across the framework with colored output
 * and persistent file logging.
 * @module utils/logger
 * @author Vicky
 * @version 1.1.0
 */

import fs from 'fs';
import path from 'path';
import type {LogEntry, LogLevel} from '../types';

/**
 * ANSI color codes for console output
 */
const Colors = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    gray: '\x1b[90m',
};

/**
 * Log level to color mapping
 */
const LEVEL_COLORS: Record<LogLevel, string> = {
    debug: Colors.gray,
    info: Colors.blue,
    warn: Colors.yellow,
    error: Colors.red,
};

/**
 * Log level priority
 */
const LEVEL_PRIORITY: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
};

/**
 * File logging configuration
 */
const LOG_DIR = process.env.LOG_DIR || 'logs';
const ENABLE_FILE_LOG = process.env.FILE_LOG !== 'false';

/**
 * Ensure log directory exists
 */
function ensureLogDir(): void {
    if (!fs.existsSync(LOG_DIR)) {
        fs.mkdirSync(LOG_DIR, {recursive: true});
    }
}

/**
 * Get daily log file path
 */
function getLogFilePath(): string {
    const date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    return path.join(LOG_DIR, `app-${date}.log`);
}

/**
 * Logger Utility Class
 */
export class Logger {

    private readonly context: string;
    private readonly minLevel: LogLevel;
    private readonly logs: LogEntry[] = [];

    constructor(context: string, minLevel: LogLevel = 'debug') {
        this.context = context;
        this.minLevel = minLevel;
    }

    /* ---------- Public Log Methods ---------- */

    debug(message: string, data?: Record<string, unknown>): void {
        this.log('debug', message, data);
    }

    info(message: string, data?: Record<string, unknown>): void {
        this.log('info', message, data);
    }

    warn(message: string, data?: Record<string, unknown>): void {
        this.log('warn', message, data);
    }

    error(
        message: string,
        error?: Error | unknown,
        data?: Record<string, unknown>
    ): void {
        const errorData =
            error instanceof Error
                ? {error: error.message, stack: error.stack, ...data}
                : {error, ...data};

        this.log('error', message, errorData);
    }

    /* ---------- Test Helpers ---------- */

    step(stepNumber: number, description: string): void {
        this.info(`Step ${stepNumber}: ${description}`);
    }

    testStart(testName: string): void {
        this.info('='.repeat(60));
        this.info(`Starting Test: ${testName}`);
        this.info('='.repeat(60));
    }

    testEnd(testName: string, status: 'passed' | 'failed' | 'skipped'): void {
        const color =
            status === 'passed'
                ? Colors.green
                : status === 'failed'
                    ? Colors.red
                    : Colors.yellow;

        this.info(`${color}Test ${status.toUpperCase()}: ${testName}${Colors.reset}`);
    }

    /* ---------- Enhanced Logging Methods ---------- */

    /**
     * Log HTTP request
     */
    logRequest(method: string, url: string, body?: any): void {
        this.info(`[${method}] ${url}`, {body});
    }

    /**
     * Log HTTP response
     */
    logResponse(status: number, duration: number, size?: number): void {
        this.info(`Response: ${status}`, {duration: `${duration}ms`, size});
    }

    /**
     * Log error with context
     */
    logError(error: Error, context?: Record<string, any>): void {
        this.error(error.message, error, context);
    }

    /**
     * Log test start with icon
     */
    logTestStart(testName: string): void {
        this.info(`▶ Starting: ${testName}`);
    }

    /**
     * Log test end with status icon
     */
    logTestEnd(testName: string, status: 'PASS' | 'FAIL' | 'SKIP'): void {
        const icon = status === 'PASS' ? '✓' : status === 'FAIL' ? '✗' : '⊘';
        this.info(`${icon} ${status}: ${testName}`);
    }

    /**
     * Log performance metric
     */
    logPerformance(operationName: string, durationMs: number, threshold?: number): void {
        const status = threshold && durationMs > threshold ? '⚠' : '✓';
        this.info(`${status} Performance: ${operationName} took ${durationMs.toFixed(2)}ms`, {threshold});
    }

    /**
     * Log assertion
     */
    logAssertion(description: string, passed: boolean): void {
        const icon = passed ? '✓' : '✗';
        const level = passed ? 'info' : 'warn';
        this.log(level as LogLevel, `${icon} Assertion: ${description}`);
    }

    /**
     * Log data validation
     */
    logValidation(fieldName: string, isValid: boolean, errors?: string[]): void {
        if (isValid) {
            this.info(`✓ Validation passed: ${fieldName}`);
        } else {
            this.warn(`✗ Validation failed: ${fieldName}`, {errors});
        }
    }

    /* ---------- Log Storage ---------- */

    getLogs(): LogEntry[] {
        return [...this.logs];
    }

    getLogsByLevel(level: LogLevel): LogEntry[] {
        return this.logs.filter(log => log.level === level);
    }

    clearLogs(): void {
        this.logs.length = 0;
    }

    child(childContext: string): Logger {
        return new Logger(`${this.context}:${childContext}`, this.minLevel);
    }

    /* ---------- Core Logger ---------- */

    private log(level: LogLevel, message: string, data?: Record<string, unknown>): void {
        if (LEVEL_PRIORITY[level] < LEVEL_PRIORITY[this.minLevel]) {
            return;
        }

        const entry: LogEntry = {
            timestamp: new Date(),
            level,
            message,
            context: data,
        };

        // Store in memory
        this.logs.push(entry);

        // Write to file
        this.writeToFile(entry);

        // Console output
        const timestamp = entry.timestamp.toISOString();
        const levelStr = level.toUpperCase().padEnd(5);
        const color = LEVEL_COLORS[level];

        let output =
            `${Colors.gray}[${timestamp}]${Colors.reset} ` +
            `${color}${levelStr}${Colors.reset} ` +
            `${Colors.cyan}[${this.context}]${Colors.reset} ` +
            `${message}`;

        if (data && Object.keys(data).length > 0) {
            output += ` ${Colors.gray}${JSON.stringify(data)}${Colors.reset}`;
        }

        switch (level) {
            case 'error':
                console.error(output);
                break;
            case 'warn':
                console.warn(output);
                break;
            default:
                console.log(output);
        }
    }

    /**
     * Write log entry to file
     */
    private writeToFile(entry: LogEntry): void {
        if (!ENABLE_FILE_LOG) return;

        ensureLogDir();
        const filePath = getLogFilePath();

        const logLine =
            JSON.stringify({
                timestamp: entry.timestamp.toISOString(),
                level: entry.level,
                logger: this.context,
                message: entry.message,
                data: entry.context ?? {},
            }) + '\n';

        fs.appendFileSync(filePath, logLine, {encoding: 'utf8'});
    }
}

/**
 * Default framework logger
 */
export default Logger;
