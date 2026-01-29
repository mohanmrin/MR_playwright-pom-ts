/**
 * Example: Test Isolation & Data Cleanup
 * Demonstrates automatic cleanup of test data
 */

import {expect, test} from '@playwright/test';
import {TestDataCleanup} from '../../src/utils/testDataCleanup';

test.describe('Test Isolation Examples', () => {
    let cleanup: TestDataCleanup;

    test.beforeEach(() => {
        cleanup = new TestDataCleanup();
    });

    test('should register and execute cleanup tasks', async () => {
        const executedTasks: string[] = [];

        await cleanup.register('task-1', async () => {
            executedTasks.push('task-1');
        });

        await cleanup.register('task-2', async () => {
            executedTasks.push('task-2');
        });

        await cleanup.register('task-3', async () => {
            executedTasks.push('task-3');
        });

        await cleanup.executeAll();

        expect(executedTasks).toEqual(['task-3', 'task-2', 'task-1']);
    });

    test('should execute cleanup with transaction', async () => {
        const result = await cleanup.withTransaction(async (cleanup) => {
            await cleanup.registerSimple(async () => {
            });
            return 'test-result';
        });

        expect(result).toBe('test-result');
        expect(cleanup.getTaskCount()).toBe(0);
    });

    test('should track executed tasks', async () => {
        await cleanup.register('cleanup-1', async () => {
        });
        await cleanup.register('cleanup-2', async () => {
        });

        await cleanup.executeAll();

        const executed = cleanup.getExecutedTasks();
        expect(executed.length).toBe(2);
    });

    test('should handle cleanup with priority', async () => {
        const order: string[] = [];

        await cleanup.register('low-priority', async () => {
            order.push('low');
        }, 1);

        await cleanup.register('high-priority', async () => {
            order.push('high');
        }, 10);

        await cleanup.register('medium-priority', async () => {
            order.push('medium');
        }, 5);

        await cleanup.executeAll();

        expect(order[0]).toBe('high');
        expect(order[1]).toBe('medium');
        expect(order[2]).toBe('low');
    });

    test('should continue cleanup even if task fails', async () => {
        const executed: string[] = [];

        await cleanup.register('task-1', async () => {
            executed.push('task-1');
        });

        await cleanup.register('failing-task', async () => {
            executed.push('failing');
            throw new Error('Task failed');
        });

        await cleanup.register('task-3', async () => {
            executed.push('task-3');
        });

        await cleanup.executeAll();

        expect(executed).toContain('task-1');
        expect(executed).toContain('failing');
        expect(executed).toContain('task-3');
    });

    test('should prevent registration during execution', async () => {
        let caughtError: unknown = null;

        await cleanup.register('task-1', async () => {
            try {
                await cleanup.register('task-2', async () => {
                });
            } catch (e) {
                caughtError = e;
            }
        });

        await cleanup.executeAll();

        if (caughtError === null) {
            throw new Error('Expected an error to be thrown');
        }
        if (!(caughtError instanceof Error)) {
            throw new Error(`Expected Error instance, got: ${String(caughtError)}`);
        }
        expect(caughtError.message).toContain('Cannot register');
    });

    test('should clear all tasks', async () => {
        await cleanup.register('task-1', async () => {
        });
        await cleanup.register('task-2', async () => {
        });

        expect(cleanup.getTaskCount()).toBe(2);

        cleanup.clear();

        expect(cleanup.getTaskCount()).toBe(0);
    });

    test('should generate cleanup report', async () => {
        await cleanup.register('cleanup-1', async () => {
        });
        await cleanup.register('cleanup-2', async () => {
        });

        await cleanup.executeAll();

        const report = cleanup.getReport();

        expect(report).toContain('Test Data Cleanup Report');
        expect(report).toContain('Executed Tasks: 2');
    });
});
