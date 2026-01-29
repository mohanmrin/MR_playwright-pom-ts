/**
 * Data Validator Utility
 * Validates test data against schemas and patterns
 */

export interface ValidationResult {
    valid: boolean;
    errors: string[];
}

export class DataValidator {
    /**
     * Validate a todo object
     * @param data - Data to validate
     * @returns Validation result
     */
    static validateTodo(data: any): ValidationResult {
        const errors: string[] = [];

        if (typeof data.id !== 'number') {
            errors.push('id must be a number');
        }
        if (typeof data.title !== 'string') {
            errors.push('title must be a string');
        }
        if (data.title && data.title.length === 0) {
            errors.push('title cannot be empty');
        }
        if (typeof data.completed !== 'boolean') {
            errors.push('completed must be boolean');
        }

        return {valid: errors.length === 0, errors};
    }

    /**
     * Validate a user object
     * @param data - Data to validate
     * @returns Validation result
     */
    static validateUser(data: any): ValidationResult {
        const errors: string[] = [];

        if (typeof data.id !== 'number') {
            errors.push('id must be a number');
        }
        if (typeof data.name !== 'string' || data.name.length === 0) {
            errors.push('name must be a non-empty string');
        }
        if (!this.validateEmail(data.email)) {
            errors.push('email must be a valid email address');
        }
        if (data.age && (typeof data.age !== 'number' || data.age < 0)) {
            errors.push('age must be a positive number');
        }

        return {valid: errors.length === 0, errors};
    }

    /**
     * Sanitize a string by trimming and normalizing whitespace
     * @param str - String to sanitize
     * @returns Sanitized string
     */
    static sanitizeString(str: string): string {
        return str.trim().replace(/\s+/g, ' ');
    }

    /**
     * Validate an email address
     * @param email - Email to validate
     * @returns True if valid email
     */
    static validateEmail(email: string): boolean {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Validate a URL
     * @param url - URL to validate
     * @returns True if valid URL
     */
    static validateUrl(url: string): boolean {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Validate a phone number (basic validation)
     * @param phone - Phone number to validate
     * @returns True if valid phone number
     */
    static validatePhone(phone: string): boolean {
        const phoneRegex = /^[\d\s\-\+\(\)]+$/;
        return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
    }

    /**
     * Validate that a value is not null or undefined
     * @param value - Value to check
     * @param fieldName - Name of the field for error message
     * @returns Validation result
     */
    static validateRequired(value: any, fieldName: string = 'value'): ValidationResult {
        const errors: string[] = [];
        if (value === null || value === undefined) {
            errors.push(`${fieldName} is required`);
        }
        return {valid: errors.length === 0, errors};
    }

    /**
     * Validate that a string has minimum length
     * @param str - String to validate
     * @param minLength - Minimum length
     * @param fieldName - Name of the field for error message
     * @returns Validation result
     */
    static validateMinLength(str: string, minLength: number, fieldName: string = 'value'): ValidationResult {
        const errors: string[] = [];
        if (str.length < minLength) {
            errors.push(`${fieldName} must be at least ${minLength} characters`);
        }
        return {valid: errors.length === 0, errors};
    }

    /**
     * Validate that a string has maximum length
     * @param str - String to validate
     * @param maxLength - Maximum length
     * @param fieldName - Name of the field for error message
     * @returns Validation result
     */
    static validateMaxLength(str: string, maxLength: number, fieldName: string = 'value'): ValidationResult {
        const errors: string[] = [];
        if (str.length > maxLength) {
            errors.push(`${fieldName} must be at most ${maxLength} characters`);
        }
        return {valid: errors.length === 0, errors};
    }

    /**
     * Validate that a number is within a range
     * @param num - Number to validate
     * @param min - Minimum value
     * @param max - Maximum value
     * @param fieldName - Name of the field for error message
     * @returns Validation result
     */
    static validateRange(num: number, min: number, max: number, fieldName: string = 'value'): ValidationResult {
        const errors: string[] = [];
        if (num < min || num > max) {
            errors.push(`${fieldName} must be between ${min} and ${max}`);
        }
        return {valid: errors.length === 0, errors};
    }

    /**
     * Validate that a value matches a pattern
     * @param value - Value to validate
     * @param pattern - Regex pattern
     * @param fieldName - Name of the field for error message
     * @returns Validation result
     */
    static validatePattern(value: string, pattern: RegExp, fieldName: string = 'value'): ValidationResult {
        const errors: string[] = [];
        if (!pattern.test(value)) {
            errors.push(`${fieldName} does not match required pattern`);
        }
        return {valid: errors.length === 0, errors};
    }

    /**
     * Validate that a value is one of allowed values
     * @param value - Value to validate
     * @param allowedValues - Array of allowed values
     * @param fieldName - Name of the field for error message
     * @returns Validation result
     */
    static validateEnum(value: any, allowedValues: any[], fieldName: string = 'value'): ValidationResult {
        const errors: string[] = [];
        if (!allowedValues.includes(value)) {
            errors.push(`${fieldName} must be one of: ${allowedValues.join(', ')}`);
        }
        return {valid: errors.length === 0, errors};
    }

    /**
     * Get formatted validation report
     * @param result - Validation result
     * @returns Formatted report string
     */
    static getReport(result: ValidationResult): string {
        if (result.valid) {
            return 'Validation passed';
        }
        return `Validation failed:\n${result.errors.map((e, i) => `  ${i + 1}. ${e}`).join('\n')}`;
    }
}

