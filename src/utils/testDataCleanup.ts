/**
 * Test Data Cleanup Utility
 */
export interface CleanupTask {
    name: string;
    execute: () => Promise<void>;
    priority?: number;
}

export class TestDataCleanup {
    private cleanupTasks: CleanupTask[] = [];
    private isExecuting = false;
    private executedTasks: string[] = [];

    async register(name: string, task: () => Promise<void>, priority: number = 0): Promise<void> {
        if (this.isExecuting) throw new Error('Cannot register');
        this.cleanupTasks.push({name, execute: task, priority});
    }

    async registerSimple(task: () => Promise<void>): Promise<void> {
        await this.register(`cleanup-${Date.now()}`, task);
    }

    async executeAll(): Promise<void> {
        if (this.isExecuting) throw new Error('Already executing');
        this.isExecuting = true;
        this.executedTasks = [];
        try {
            // Check if any task has priority
            const hasPriority = this.cleanupTasks.some(t => t.priority !== undefined && t.priority !== 0);

            let tasksToExecute = [...this.cleanupTasks];

            if (hasPriority) {
                // Sort by priority (high to low), then by registration order (LIFO)
                tasksToExecute.sort((a, b) => {
                    const priorityDiff = (b.priority || 0) - (a.priority || 0);
                    if (priorityDiff !== 0) return priorityDiff;
                    // Same priority: maintain LIFO order (reverse registration order)
                    return this.cleanupTasks.indexOf(b) - this.cleanupTasks.indexOf(a);
                });
            } else {
                // No priorities: execute in LIFO order (reverse registration order)
                tasksToExecute.reverse();
            }

            for (const task of tasksToExecute) {
                try {
                    await task.execute();
                    this.executedTasks.push(task.name);
                } catch (e) {
                    console.error(`Failed: ${task.name}`);
                }
            }
        } finally {
            this.isExecuting = false;
            this.cleanupTasks = [];
        }
    }

    async withTransaction<T>(fn: (cleanup: TestDataCleanup) => Promise<T>): Promise<T> {
        try {
            return await fn(this);
        } finally {
            await this.executeAll();
        }
    }

    getTaskCount(): number {
        return this.cleanupTasks.length;
    }

    getExecutedTasks(): string[] {
        return [...this.executedTasks];
    }

    clear(): void {
        this.cleanupTasks = [];
        this.executedTasks = [];
    }

    isRunning(): boolean {
        return this.isExecuting;
    }

    getReport(): string {
        return `Test Data Cleanup Report\nRegistered Tasks: ${this.cleanupTasks.length}\nExecuted Tasks: ${this.executedTasks.length}\nExecuted: ${this.executedTasks.join(', ')}`;
    }
}


