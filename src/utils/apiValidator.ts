/**
 * @fileoverview API Validator Utility
 * @description Provides OpenAPI/Swagger validation and request/response schema validation
 * @module utils/apiValidator
 * @author Vicky
 * @version 1.0.0
 */

import {APIResponse} from '@playwright/test';

/**
 * OpenAPI schema definition
 */
export interface OpenAPISchema {
    openapi: string;
    info: {
        title: string;
        version: string;
    };
    paths: Record<string, any>;
    components?: {
        schemas: Record<string, any>;
    };
}

/**
 * Validation result
 */
export interface ValidationResult {
    valid: boolean;
    errors: string[];
    warnings: string[];
}

/**
 * API Validator for OpenAPI/Swagger validation
 */
export class ApiValidator {
    private openAPISchema: OpenAPISchema | null = null;
    private schemaCache: Map<string, any> = new Map();

    /**
     * Load OpenAPI schema from URL or file
     */
    async loadOpenAPISchema(schemaUrl: string): Promise<void> {
        try {
            const response = await fetch(schemaUrl);
            this.openAPISchema = await response.json();
            this.cacheSchemas();
        } catch (error) {
            throw new Error(`Failed to load OpenAPI schema: ${error}`);
        }
    }

    /**
     * Validate request against OpenAPI spec
     */
    validateRequest(method: string, path: string, requestBody?: any): ValidationResult {
        const errors: string[] = [];
        const warnings: string[] = [];

        if (!this.openAPISchema) {
            return {valid: false, errors: ['OpenAPI schema not loaded'], warnings};
        }

        // Find matching path in OpenAPI spec
        const pathSpec = this.openAPISchema.paths[path];
        if (!pathSpec) {
            errors.push(`Path ${path} not found in OpenAPI spec`);
            return {valid: false, errors, warnings};
        }

        // Check method
        const methodSpec = pathSpec[method.toLowerCase()];
        if (!methodSpec) {
            errors.push(`Method ${method} not found for path ${path}`);
            return {valid: false, errors, warnings};
        }

        // Validate request body if present
        if (requestBody && methodSpec.requestBody) {
            const bodySchema = methodSpec.requestBody.content?.['application/json']?.schema;
            if (bodySchema) {
                const bodyValidation = this.validateSchema(requestBody, bodySchema);
                errors.push(...bodyValidation.errors);
                warnings.push(...bodyValidation.warnings);
            }
        }

        return {
            valid: errors.length === 0,
            errors,
            warnings
        };
    }

    /**
     * Validate response against OpenAPI spec
     */
    async validateResponse(method: string, path: string, response: APIResponse): Promise<ValidationResult> {
        const errors: string[] = [];
        const warnings: string[] = [];

        if (!this.openAPISchema) {
            return {valid: false, errors: ['OpenAPI schema not loaded'], warnings};
        }

        const pathSpec = this.openAPISchema.paths[path];
        if (!pathSpec) {
            errors.push(`Path ${path} not found in OpenAPI spec`);
            return {valid: false, errors, warnings};
        }

        const methodSpec = pathSpec[method.toLowerCase()];
        if (!methodSpec) {
            errors.push(`Method ${method} not found for path ${path}`);
            return {valid: false, errors, warnings};
        }

        // Check status code
        const statusCode = response.status().toString();
        const responseSpec = methodSpec.responses?.[statusCode];
        if (!responseSpec) {
            errors.push(`Status code ${statusCode} not defined in OpenAPI spec`);
        }

        // Validate response body
        try {
            const responseBody = await response.json();
            const bodySchema = responseSpec?.content?.['application/json']?.schema;
            if (bodySchema) {
                const bodyValidation = this.validateSchema(responseBody, bodySchema);
                errors.push(...bodyValidation.errors);
                warnings.push(...bodyValidation.warnings);
            }
        } catch (error) {
            warnings.push('Could not parse response body as JSON');
        }

        return {
            valid: errors.length === 0,
            errors,
            warnings
        };
    }

    /**
     * Get schema by name
     */
    getSchema(schemaName: string): any {
        return this.schemaCache.get(schemaName);
    }

    /**
     * Get all available schemas
     */
    getAllSchemas(): Map<string, any> {
        return this.schemaCache;
    }

    /**
     * Clear cached schemas
     */
    clearCache(): void {
        this.schemaCache.clear();
        this.openAPISchema = null;
    }

    /**
     * Cache component schemas for quick lookup
     */
    private cacheSchemas(): void {
        if (!this.openAPISchema?.components?.schemas) return;

        Object.entries(this.openAPISchema.components.schemas).forEach(([name, schema]) => {
            this.schemaCache.set(name, schema);
        });
    }

    /**
     * Validate data against JSON schema
     */
    private validateSchema(data: any, schema: any): ValidationResult {
        const errors: string[] = [];
        const warnings: string[] = [];

        // Basic type validation
        if (schema.type) {
            const actualType = Array.isArray(data) ? 'array' : typeof data;
            if (actualType !== schema.type) {
                errors.push(`Expected type ${schema.type}, got ${actualType}`);
            }
        }

        // Enum validation
        if (schema.enum && !schema.enum.includes(data)) {
            errors.push(`Value must be one of: ${schema.enum.join(', ')}`);
        }

        // Min/Max validation for numbers
        if (typeof data === 'number') {
            if (schema.minimum !== undefined && data < schema.minimum) {
                errors.push(`Value must be >= ${schema.minimum}`);
            }
            if (schema.maximum !== undefined && data > schema.maximum) {
                errors.push(`Value must be <= ${schema.maximum}`);
            }
        }

        // Min/Max length for strings
        if (typeof data === 'string') {
            if (schema.minLength !== undefined && data.length < schema.minLength) {
                errors.push(`String length must be >= ${schema.minLength}`);
            }
            if (schema.maxLength !== undefined && data.length > schema.maxLength) {
                errors.push(`String length must be <= ${schema.maxLength}`);
            }
        }

        // Required fields validation
        if (schema.required && typeof data === 'object') {
            schema.required.forEach((field: string) => {
                if (!(field in data)) {
                    errors.push(`Required field '${field}' is missing`);
                }
            });
        }

        // Properties validation
        if (schema.properties && typeof data === 'object') {
            Object.entries(schema.properties).forEach(([key, propSchema]: [string, any]) => {
                if (key in data) {
                    const propValidation = this.validateSchema(data[key], propSchema);
                    errors.push(...propValidation.errors);
                    warnings.push(...propValidation.warnings);
                }
            });
        }

        return {valid: errors.length === 0, errors, warnings};
    }
}

