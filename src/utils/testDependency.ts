/**
 * Test Dependency Management Utility
 */
export interface DependencyNode {
    testName: string;
    dependencies: string[];
    status: 'pending' | 'running' | 'passed' | 'failed';
    error?: Error;
}

export interface DependencyGraph {
    nodes: Map<string, DependencyNode>;
    executionOrder: string[];
}

export class TestDependency {
    private dependencies: Map<string, string[]> = new Map();
    private executionResults: Map<string, 'passed' | 'failed'> = new Map();

    registerDependency(testName: string, dependsOn: string[] = []): void {
        this.dependencies.set(testName, dependsOn);
    }

    recordResult(testName: string, passed: boolean): void {
        this.executionResults.set(testName, passed ? 'passed' : 'failed');
    }

    areDependenciesMet(testName: string): boolean {
        const deps = this.dependencies.get(testName) || [];
        return deps.every(dep => this.executionResults.get(dep) === 'passed');
    }

    getReadyTests(): string[] {
        const ready: string[] = [];
        for (const [testName] of this.dependencies) {
            if (!this.executionResults.has(testName) && this.areDependenciesMet(testName)) ready.push(testName);
        }
        return ready;
    }

    getBlockedTests(): string[] {
        const blocked: string[] = [];
        for (const [testName] of this.dependencies) {
            if (!this.executionResults.has(testName) && !this.areDependenciesMet(testName)) blocked.push(testName);
        }
        return blocked;
    }

    validateNoCycles(): boolean {
        const visited = new Set<string>();
        const recursionStack = new Set<string>();
        const hasCycle = (node: string): boolean => {
            visited.add(node);
            recursionStack.add(node);
            const deps = this.dependencies.get(node) || [];
            for (const dep of deps) {
                if (!visited.has(dep)) {
                    if (hasCycle(dep)) return true;
                } else if (recursionStack.has(dep)) return true;
            }
            recursionStack.delete(node);
            return false;
        };
        for (const [testName] of this.dependencies) {
            if (!visited.has(testName)) if (hasCycle(testName)) return false;
        }
        return true;
    }

    getExecutionOrder(): string[] {
        if (!this.validateNoCycles()) throw new Error('Circular dependency detected');
        const visited = new Set<string>();
        const order: string[] = [];
        const visit = (node: string) => {
            if (visited.has(node)) return;
            visited.add(node);
            const deps = this.dependencies.get(node) || [];
            for (const dep of deps) visit(dep);
            order.push(node);
        };
        for (const [testName] of this.dependencies) visit(testName);
        return order;
    }

    getDependencyGraph(): DependencyGraph {
        const nodes = new Map<string, DependencyNode>();
        for (const [testName, deps] of this.dependencies) {
            nodes.set(testName, {
                testName,
                dependencies: deps,
                status: this.executionResults.has(testName) ? (this.executionResults.get(testName) === 'passed' ? 'passed' : 'failed') : 'pending'
            });
        }
        return {nodes, executionOrder: this.getExecutionOrder()};
    }

    generateReport(): string {
        const graph = this.getDependencyGraph();
        let report = `Test Dependency Report\nTotal Tests: ${graph.nodes.size}\nExecution Order:\n`;
        graph.executionOrder.forEach((test, index) => {
            const node = graph.nodes.get(test)!;
            report += `${index + 1}. ${test} (${node.status})\n`;
        });
        return report;
    }

    clear(): void {
        this.dependencies.clear();
        this.executionResults.clear();
    }
}


