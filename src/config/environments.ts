/**
 * @fileoverview Environment Configuration for Multi-Environment Testing
 * @description Manages different environment settings for dev, staging, and production.
 * @module config/environments
 * @author Vicky
 * @version 1.0.0
 */

import type {Environment, EnvironmentConfig} from '../types';

/**
 * Environment configurations for dev, staging, and production
 *
 * @constant
 * @type {Record<Environment, EnvironmentConfig>}
 *
 * @description
 * ## Environment Variables:
 * - `DEV_BASE_URL`, `DEV_API_URL`: Development URLs
 * - `STAGING_BASE_URL`, `STAGING_API_URL`: Staging URLs
 * - `PROD_BASE_URL`, `PROD_API_URL`: Production URLs
 */
const environments: Record<Environment, EnvironmentConfig> = {
    dev: {
        name: 'dev',
        baseUrl: process.env.DEV_BASE_URL || 'http://localhost:3000',
        apiUrl: process.env.DEV_API_URL || 'http://localhost:3001/api',
        timeout: 60000,
        retries: 0,
    },
    staging: {
        name: 'staging',
        baseUrl: process.env.STAGING_BASE_URL || 'https://staging.example.com',
        apiUrl: process.env.STAGING_API_URL || 'https://staging-api.example.com',
        timeout: 30000,
        retries: 2,
    },
    production: {
        name: 'production',
        baseUrl: process.env.PROD_BASE_URL || 'https://www.example.com',
        apiUrl: process.env.PROD_API_URL || 'https://api.example.com',
        timeout: 30000,
        retries: 3,
    },
};

/**
 * Get the current environment configuration
 *
 * @param {Environment} [env] - Environment name (defaults to TEST_ENV or 'staging')
 * @returns {EnvironmentConfig} Environment configuration object
 * @throws {Error} If environment is not found
 *
 * @example
 * const config = getEnvironmentConfig('staging');
 * console.log(config.baseUrl);
 */
export function getEnvironmentConfig(env?: Environment): EnvironmentConfig {
    const envName = env || (process.env.TEST_ENV as Environment) || 'staging';
    const config = environments[envName];

    if (!config) {
        throw new Error(`Unknown environment: ${envName}. Valid options: ${Object.keys(environments).join(', ')}`);
    }

    return config;
}
