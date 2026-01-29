/**
 * Example: Test Dependency Management
 * Demonstrates test dependency tracking and execution ordering
 */

import {expect, test} from '@playwright/test';
import {TestDependency} from '../../src/utils/testDependency';

test.describe('Test Dependency Examples', () => {
    let dependency: TestDependency;

    test.beforeEach(() => {
        dependency = new TestDependency();
    });

    test('should register test dependencies', () => {
        dependency.registerDependency('test-1', []);
        dependency.registerDependency('test-2', ['test-1']);
        dependency.registerDependency('test-3', ['test-1', 'test-2']);

        expect(dependency.getReadyTests()).toContain('test-1');
    });

    test('should identify ready tests', () => {
        dependency.registerDependency('test-1', []);
        dependency.registerDependency('test-2', ['test-1']);
        dependency.registerDependency('test-3', ['test-2']);

        const ready = dependency.getReadyTests();

        expect(ready).toContain('test-1');
        expect(ready).not.toContain('test-2');
    });

    test('should identify blocked tests', () => {
        dependency.registerDependency('test-1', []);
        dependency.registerDependency('test-2', ['test-1']);
        dependency.registerDependency('test-3', ['test-2']);

        const blocked = dependency.getBlockedTests();

        expect(blocked).toContain('test-2');
        expect(blocked).toContain('test-3');
    });

    test('should update ready tests after execution', () => {
        dependency.registerDependency('test-1', []);
        dependency.registerDependency('test-2', ['test-1']);
        dependency.registerDependency('test-3', ['test-2']);

        let ready = dependency.getReadyTests();
        expect(ready).toContain('test-1');

        dependency.recordResult('test-1', true);
        ready = dependency.getReadyTests();
        expect(ready).toContain('test-2');

        dependency.recordResult('test-2', true);
        ready = dependency.getReadyTests();
        expect(ready).toContain('test-3');
    });

    test('should validate no circular dependencies', () => {
        dependency.registerDependency('test-1', ['test-2']);
        dependency.registerDependency('test-2', ['test-1']);

        const isValid = dependency.validateNoCycles();

        expect(isValid).toBe(false);
    });

    test('should detect circular dependencies', () => {
        dependency.registerDependency('test-1', ['test-3']);
        dependency.registerDependency('test-2', ['test-1']);
        dependency.registerDependency('test-3', ['test-2']);

        expect(() => dependency.getExecutionOrder()).toThrow();
    });

    test('should get execution order (topological sort)', () => {
        dependency.registerDependency('test-1', []);
        dependency.registerDependency('test-2', ['test-1']);
        dependency.registerDependency('test-3', ['test-1', 'test-2']);
        dependency.registerDependency('test-4', ['test-3']);

        const order = dependency.getExecutionOrder();

        expect(order.indexOf('test-1')).toBeLessThan(order.indexOf('test-2'));
        expect(order.indexOf('test-2')).toBeLessThan(order.indexOf('test-3'));
        expect(order.indexOf('test-3')).toBeLessThan(order.indexOf('test-4'));
    });

    test('should check if dependencies are met', () => {
        dependency.registerDependency('test-1', []);
        dependency.registerDependency('test-2', ['test-1']);

        expect(dependency.areDependenciesMet('test-1')).toBe(true);
        expect(dependency.areDependenciesMet('test-2')).toBe(false);

        dependency.recordResult('test-1', true);

        expect(dependency.areDependenciesMet('test-2')).toBe(true);
    });

    test('should handle failed dependencies', () => {
        dependency.registerDependency('test-1', []);
        dependency.registerDependency('test-2', ['test-1']);

        dependency.recordResult('test-1', false);

        expect(dependency.areDependenciesMet('test-2')).toBe(false);
    });

    test('should get dependency graph', () => {
        dependency.registerDependency('test-1', []);
        dependency.registerDependency('test-2', ['test-1']);

        const graph = dependency.getDependencyGraph();

        expect(graph.nodes.size).toBe(2);
        expect(graph.executionOrder.length).toBe(2);
    });

    test('should generate dependency report', () => {
        dependency.registerDependency('test-1', []);
        dependency.registerDependency('test-2', ['test-1']);

        const report = dependency.generateReport();

        expect(report).toContain('Test Dependency Report');
        expect(report).toContain('Execution Order');
        expect(report).toContain('test-1');
        expect(report).toContain('test-2');
    });

    test('should clear all dependencies', () => {
        dependency.registerDependency('test-1', []);
        dependency.registerDependency('test-2', ['test-1']);

        dependency.clear();

        const graph = dependency.getDependencyGraph();
        expect(graph.nodes.size).toBe(0);
    });
});
