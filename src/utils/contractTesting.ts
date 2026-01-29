/**
 * @fileoverview Contract Testing Utility
 * @description Provides contract testing capabilities for API testing
 * @module utils/contractTesting
 * @author Vicky
 * @version 1.0.0
 */

import {APIResponse} from '@playwright/test';

/**
 * Contract definition
 */
export interface Contract {
    name: string;
    method: string;
    path: string;
    requestSchema?: any;
    responseSchema: any;
    statusCode: number;
    description?: string;
}

/**
 * Contract verification result
 */
export interface ContractVerificationResult {
    contractName: string;
    passed: boolean;
    errors: string[];
    warnings: string[];
    duration: number;
}

/**
 * Contract Testing utility
 */
export class ContractTesting {
    private contracts: Map<string, Contract> = new Map();
    private verificationResults: ContractVerificationResult[] = [];

    /**
     * Register a contract
     */
    registerContract(contract: Contract): void {
        this.contracts.set(contract.name, contract);
    }

    /**
     * Register multiple contracts
     */
    registerContracts(contracts: Contract[]): void {
        contracts.forEach(contract => this.registerContract(contract));
    }

    /**
     * Verify response against contract
     */
    async verifyContract(contractName: string, response: APIResponse, requestBody?: any): Promise<ContractVerificationResult> {
        const startTime = Date.now();
        const errors: string[] = [];
        const warnings: string[] = [];

        const contract = this.contracts.get(contractName);
        if (!contract) {
            return {
                contractName,
                passed: false,
                errors: [`Contract '${contractName}' not found`],
                warnings,
                duration: Date.now() - startTime
            };
        }

        // Verify status code
        if (response.status() !== contract.statusCode) {
            errors.push(`Expected status ${contract.statusCode}, got ${response.status()}`);
        }

        // Verify request schema if provided
        if (contract.requestSchema && requestBody) {
            const requestValidation = this.validateSchema(requestBody, contract.requestSchema);
            errors.push(...requestValidation.errors);
            warnings.push(...requestValidation.warnings);
        }

        // Verify response schema
        try {
            const responseBody = await response.json();
            const responseValidation = this.validateSchema(responseBody, contract.responseSchema);
            errors.push(...responseValidation.errors);
            warnings.push(...responseValidation.warnings);
        } catch (error) {
            errors.push('Failed to parse response body as JSON');
        }

        const result: ContractVerificationResult = {
            contractName,
            passed: errors.length === 0,
            errors,
            warnings,
            duration: Date.now() - startTime
        };

        this.verificationResults.push(result);
        return result;
    }

    /**
     * Get contract by name
     */
    getContract(contractName: string): Contract | undefined {
        return this.contracts.get(contractName);
    }

    /**
     * Get all contracts
     */
    getAllContracts(): Map<string, Contract> {
        return this.contracts;
    }

    /**
     * Get verification results
     */
    getVerificationResults(): ContractVerificationResult[] {
        return this.verificationResults;
    }

    /**
     * Get verification summary
     */
    getVerificationSummary(): {
        total: number;
        passed: number;
        failed: number;
        passRate: number;
    } {
        const total = this.verificationResults.length;
        const passed = this.verificationResults.filter(r => r.passed).length;
        const failed = total - passed;

        return {
            total,
            passed,
            failed,
            passRate: total > 0 ? (passed / total) * 100 : 0
        };
    }

    /**
     * Clear all contracts and results
     */
    clear(): void {
        this.contracts.clear();
        this.verificationResults = [];
    }

    /**
     * Validate data against schema
     */
    private validateSchema(data: any, schema: any): { errors: string[]; warnings: string[] } {
        const errors: string[] = [];
        const warnings: string[] = [];

        if (!schema) return {errors, warnings};

        // Type validation
        if (schema.type) {
            const actualType = Array.isArray(data) ? 'array' : typeof data;
            if (actualType !== schema.type) {
                errors.push(`Expected type ${schema.type}, got ${actualType}`);
            }
        }

        // Required fields
        if (schema.required && typeof data === 'object' && data !== null) {
            schema.required.forEach((field: string) => {
                if (!(field in data)) {
                    errors.push(`Required field '${field}' is missing`);
                }
            });
        }

        // Properties validation
        if (schema.properties && typeof data === 'object' && data !== null) {
            Object.entries(schema.properties).forEach(([key, propSchema]: [string, any]) => {
                if (key in data) {
                    const propValidation = this.validateSchema(data[key], propSchema);
                    errors.push(...propValidation.errors);
                    warnings.push(...propValidation.warnings);
                }
            });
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

        return {errors, warnings};
    }
}

