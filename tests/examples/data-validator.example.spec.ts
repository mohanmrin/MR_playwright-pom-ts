/**
 * Example: Data Validator
 * Demonstrates data validation and schema checking
 */

import {expect, test} from '@playwright/test';
import {DataValidator} from '../../src/utils/dataValidator';

test.describe('Data Validator Examples', () => {
    test('should validate todo object', () => {
        const validTodo = {id: 1, title: 'Test Todo', completed: false};
        const result = DataValidator.validateTodo(validTodo);

        expect(result.valid).toBe(true);
        expect(result.errors).toHaveLength(0);
    });

    test('should detect invalid todo object', () => {
        const invalidTodo = {id: 'not-a-number', title: '', completed: 'not-boolean'};
        const result = DataValidator.validateTodo(invalidTodo);

        expect(result.valid).toBe(false);
        expect(result.errors.length).toBeGreaterThan(0);
        console.log('Validation errors:', result.errors);
    });

    test('should validate user object', () => {
        const validUser = {
            id: 1,
            name: 'John Doe',
            email: 'john@example.com',
            age: 30
        };
        const result = DataValidator.validateUser(validUser);

        expect(result.valid).toBe(true);
    });

    test('should detect invalid user object', () => {
        const invalidUser = {
            id: 1,
            name: '',
            email: 'invalid-email',
            age: -5
        };
        const result = DataValidator.validateUser(invalidUser);

        expect(result.valid).toBe(false);
        console.log('Validation report:', DataValidator.getReport(result));
    });

    test('should sanitize strings', () => {
        const dirty = '  Hello   World  ';
        const clean = DataValidator.sanitizeString(dirty);

        expect(clean).toBe('Hello World');
    });

    test('should validate email addresses', () => {
        expect(DataValidator.validateEmail('valid@example.com')).toBe(true);
        expect(DataValidator.validateEmail('invalid-email')).toBe(false);
        expect(DataValidator.validateEmail('another@test.co.uk')).toBe(true);
    });

    test('should validate URLs', () => {
        expect(DataValidator.validateUrl('https://example.com')).toBe(true);
        expect(DataValidator.validateUrl('http://localhost:3000')).toBe(true);
        expect(DataValidator.validateUrl('not-a-url')).toBe(false);
    });

    test('should validate phone numbers', () => {
        expect(DataValidator.validatePhone('1234567890')).toBe(true);
        expect(DataValidator.validatePhone('+1 (123) 456-7890')).toBe(true);
        expect(DataValidator.validatePhone('123')).toBe(false);
    });

    test('should validate required fields', () => {
        const result1 = DataValidator.validateRequired('value', 'name');
        expect(result1.valid).toBe(true);

        const result2 = DataValidator.validateRequired(null, 'name');
        expect(result2.valid).toBe(false);
        expect(result2.errors[0]).toContain('required');
    });

    test('should validate string length', () => {
        const minResult = DataValidator.validateMinLength('hello', 3, 'password');
        expect(minResult.valid).toBe(true);

        const minFailResult = DataValidator.validateMinLength('hi', 3, 'password');
        expect(minFailResult.valid).toBe(false);

        const maxResult = DataValidator.validateMaxLength('hello', 10, 'password');
        expect(maxResult.valid).toBe(true);

        const maxFailResult = DataValidator.validateMaxLength('hello', 3, 'password');
        expect(maxFailResult.valid).toBe(false);
    });

    test('should validate number range', () => {
        const result1 = DataValidator.validateRange(5, 1, 10, 'age');
        expect(result1.valid).toBe(true);

        const result2 = DataValidator.validateRange(15, 1, 10, 'age');
        expect(result2.valid).toBe(false);
        expect(result2.errors[0]).toContain('between');
    });

    test('should validate pattern matching', () => {
        const result1 = DataValidator.validatePattern('ABC123', /^[A-Z]+\d+$/, 'code');
        expect(result1.valid).toBe(true);

        const result2 = DataValidator.validatePattern('abc123', /^[A-Z]+\d+$/, 'code');
        expect(result2.valid).toBe(false);
    });

    test('should validate enum values', () => {
        const result1 = DataValidator.validateEnum('active', ['active', 'inactive', 'pending'], 'status');
        expect(result1.valid).toBe(true);

        const result2 = DataValidator.validateEnum('unknown', ['active', 'inactive', 'pending'], 'status');
        expect(result2.valid).toBe(false);
        expect(result2.errors[0]).toContain('one of');
    });

    test('should generate validation report', () => {
        const invalidTodo = {id: 'not-a-number', title: '', completed: 'not-boolean'};
        const result = DataValidator.validateTodo(invalidTodo);

        const report = DataValidator.getReport(result);
        console.log(report);

        expect(report).toContain('Validation failed');
    });

    test('should validate complex data structure', () => {
        const data = {
            user: {
                id: 1,
                name: 'John',
                email: 'john@example.com'
            },
            todos: [
                {id: 1, title: 'Todo 1', completed: false},
                {id: 2, title: 'Todo 2', completed: true}
            ]
        };

        // Validate user
        const userResult = DataValidator.validateUser(data.user);
        expect(userResult.valid).toBe(true);

        // Validate todos
        data.todos.forEach(todo => {
            const todoResult = DataValidator.validateTodo(todo);
            expect(todoResult.valid).toBe(true);
        });
    });
});

