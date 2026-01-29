/**
 * @fileoverview Environment Manager for Multi-Environment Testing
 * @description Manages environment switching, validation, and configuration merging
 * @module config/environmentManager
 * @author Vicky
 * @version 1.0.0
 */

import type {Environment, EnvironmentConfig} from '../types';
import {getEnvironmentConfig} from './environments';

/**
 * Extended environment configuration with custom properties
 */
export interface ExtendedEnvironmentConfig extends EnvironmentConfig {
    [key: string]: any;
}

/**
 * Environment validation result
 */
export interface ValidationResult {
    isValid: boolean;
    errors: string[];
    warnings: string[];
}

/**
 * Singleton EnvironmentManager for managing multi-environment testing
 */
export class EnvironmentManager {
    private static instance: EnvironmentManager;
    private currentEnvironment: Environment = 'staging';
    private environmentConfigs: Map<Environment, ExtendedEnvironmentConfig> = new Map();
    private customConfigs: Map<string, any> = new Map();
    private listeners: ((env: Environment) => void)[] = [];

    private constructor() {
        this.initializeEnvironments();
    }

    /**
     * Get singleton instance
     */
    static getInstance(): EnvironmentManager {
        if (!EnvironmentManager.instance) {
            EnvironmentManager.instance = new EnvironmentManager();
        }
        return EnvironmentManager.instance;
    }

    /**
     * Get current environment
     */
    getCurrentEnvironment(): Environment {
        return this.currentEnvironment;
    }

    /**
     * Get configuration for current environment
     */
    getConfig(): ExtendedEnvironmentConfig {
        const config = this.environmentConfigs.get(this.currentEnvironment);
        if (!config) {
            throw new Error(`Configuration not found for environment: ${this.currentEnvironment}`);
        }
        return {...config, ...this.customConfigs};
    }

    /**
     * Get configuration for specific environment
     */
    getConfigForEnvironment(env: Environment): ExtendedEnvironmentConfig {
        const config = this.environmentConfigs.get(env);
        if (!config) {
            throw new Error(`Configuration not found for environment: ${env}`);
        }
        return {...config};
    }

    /**
     * Switch to different environment
     */
    switchEnvironment(env: Environment): void {
        const validation = this.validateEnvironment(env);
        if (!validation.isValid) {
            throw new Error(`Invalid environment: ${validation.errors.join(', ')}`);
        }
        this.currentEnvironment = env;
        process.env.TEST_ENV = env;
        this.notifyListeners(env);
    }

    /**
     * Validate environment configuration
     */
    validateEnvironment(env: Environment): ValidationResult {
        const errors: string[] = [];
        const warnings: string[] = [];

        try {
            const config = this.environmentConfigs.get(env);
            if (!config) {
                errors.push(`Environment '${env}' not found`);
                return {isValid: false, errors, warnings};
            }

            // Validate required fields
            if (!config.baseUrl) errors.push('baseUrl is required');
            if (!config.apiUrl) errors.push('apiUrl is required');
            if (config.timeout <= 0) errors.push('timeout must be positive');
            if (config.retries < 0) errors.push('retries cannot be negative');

            // Validate URLs
            try {
                new URL(config.baseUrl);
            } catch {
                errors.push(`Invalid baseUrl: ${config.baseUrl}`);
            }

            try {
                new URL(config.apiUrl);
            } catch {
                errors.push(`Invalid apiUrl: ${config.apiUrl}`);
            }
        } catch (error) {
            errors.push(`Validation error: ${error instanceof Error ? error.message : String(error)}`);
        }

        return {
            isValid: errors.length === 0,
            errors,
            warnings
        };
    }

    /**
     * Set custom configuration for current environment
     */
    setCustomConfig(key: string, value: any): void {
        this.customConfigs.set(key, value);
    }

    /**
     * Get custom configuration
     */
    getCustomConfig(key: string): any {
        return this.customConfigs.get(key);
    }

    /**
     * Merge custom configurations
     */
    mergeConfig(customConfig: Record<string, any>): ExtendedEnvironmentConfig {
        return {
            ...this.getConfig(),
            ...customConfig
        };
    }

    /**
     * Subscribe to environment changes
     */
    onEnvironmentChange(listener: (env: Environment) => void): () => void {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    /**
     * Get all available environments
     */
    getAvailableEnvironments(): Environment[] {
        return Array.from(this.environmentConfigs.keys());
    }

    /**
     * Reset to default environment
     */
    reset(): void {
        this.currentEnvironment = 'staging';
        this.customConfigs.clear();
        process.env.TEST_ENV = 'staging';
    }

    /**
     * Initialize all environment configurations
     */
    private initializeEnvironments(): void {
        const environments: Environment[] = ['dev', 'staging', 'production'];
        environments.forEach(env => {
            const config = getEnvironmentConfig(env);
            this.environmentConfigs.set(env, {...config});
        });
        this.currentEnvironment = (process.env.TEST_ENV as Environment) || 'staging';
    }

    /**
     * Notify all listeners of environment change
     */
    private notifyListeners(env: Environment): void {
        this.listeners.forEach(listener => listener(env));
    }
}

// Export singleton instance
export const environmentManager = EnvironmentManager.getInstance();

