/**
 * @fileoverview Environment Manager Example Tests
 * @description Demonstrates environment switching, validation, and configuration management
 * @module tests/examples/environment-manager.example.spec.ts
 */

import {expect, test} from '@playwright/test';
import {environmentManager} from '../../src/config/environmentManager';

test.describe('Environment Manager Examples', () => {
    test.beforeEach(() => {
        // Reset to default environment before each test
        environmentManager.reset();
    });

    test('should get current environment', () => {
        const env = environmentManager.getCurrentEnvironment();
        expect(env).toBe('staging');
    });

    test('should get configuration for current environment', () => {
        const config = environmentManager.getConfig();
        expect(config).toHaveProperty('baseUrl');
        expect(config).toHaveProperty('apiUrl');
        expect(config).toHaveProperty('timeout');
        expect(config).toHaveProperty('retries');
    });

    test('should switch to different environment', () => {
        environmentManager.switchEnvironment('dev');
        expect(environmentManager.getCurrentEnvironment()).toBe('dev');

        const config = environmentManager.getConfig();
        expect(config.name).toBe('dev');
    });

    test('should get configuration for specific environment', () => {
        const devConfig = environmentManager.getConfigForEnvironment('dev');
        expect(devConfig.name).toBe('dev');

        const stagingConfig = environmentManager.getConfigForEnvironment('staging');
        expect(stagingConfig.name).toBe('staging');

        const prodConfig = environmentManager.getConfigForEnvironment('production');
        expect(prodConfig.name).toBe('production');
    });

    test('should validate environment configuration', () => {
        const validation = environmentManager.validateEnvironment('staging');
        expect(validation.isValid).toBe(true);
        expect(validation.errors).toHaveLength(0);
    });

    test('should reject invalid environment', () => {
        expect(() => {
            environmentManager.switchEnvironment('invalid' as any);
        }).toThrow();
    });

    test('should set and get custom configuration', () => {
        environmentManager.setCustomConfig('customKey', 'customValue');
        const value = environmentManager.getCustomConfig('customKey');
        expect(value).toBe('customValue');
    });

    test('should merge custom configuration with environment config', () => {
        const customConfig = {customTimeout: 5000, customRetries: 5};
        const merged = environmentManager.mergeConfig(customConfig);

        expect(merged).toHaveProperty('baseUrl');
        expect(merged.customTimeout).toBe(5000);
        expect(merged.customRetries).toBe(5);
    });

    test('should notify listeners on environment change', () => {
        const changes: string[] = [];
        const unsubscribe = environmentManager.onEnvironmentChange((env) => {
            changes.push(env);
        });

        environmentManager.switchEnvironment('dev');
        environmentManager.switchEnvironment('production');

        expect(changes).toEqual(['dev', 'production']);
        unsubscribe();
    });

    test('should get all available environments', () => {
        const envs = environmentManager.getAvailableEnvironments();
        expect(envs).toContain('dev');
        expect(envs).toContain('staging');
        expect(envs).toContain('production');
    });

    test('should reset to default environment', () => {
        environmentManager.switchEnvironment('dev');
        environmentManager.setCustomConfig('key', 'value');

        environmentManager.reset();

        expect(environmentManager.getCurrentEnvironment()).toBe('staging');
        expect(environmentManager.getCustomConfig('key')).toBeUndefined();
    });

    test('should validate environment URLs', () => {
        const validation = environmentManager.validateEnvironment('dev');
        expect(validation.isValid).toBe(true);

        // All environments should have valid URLs
        const allEnvs = environmentManager.getAvailableEnvironments();
        allEnvs.forEach(env => {
            const result = environmentManager.validateEnvironment(env);
            expect(result.isValid).toBe(true);
        });
    });

    test('should handle environment-specific timeouts', () => {
        environmentManager.switchEnvironment('dev');
        let devConfig = environmentManager.getConfig();
        const devTimeout = devConfig.timeout;

        environmentManager.switchEnvironment('staging');
        let stagingConfig = environmentManager.getConfig();
        const stagingTimeout = stagingConfig.timeout;

        // Different environments may have different timeouts
        expect(typeof devTimeout).toBe('number');
        expect(typeof stagingTimeout).toBe('number');
    });

    test('should handle environment-specific retries', () => {
        environmentManager.switchEnvironment('dev');
        let devConfig = environmentManager.getConfig();
        const devRetries = devConfig.retries;

        environmentManager.switchEnvironment('production');
        let prodConfig = environmentManager.getConfig();
        const prodRetries = prodConfig.retries;

        // Production typically has more retries
        expect(typeof devRetries).toBe('number');
        expect(typeof prodRetries).toBe('number');
    });
});

