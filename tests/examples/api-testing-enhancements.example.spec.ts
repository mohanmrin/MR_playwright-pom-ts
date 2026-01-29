/**
 * @fileoverview API Testing Enhancements Example Tests
 * @description Demonstrates API validation, contract testing, and mock server integration
 * @module tests/examples/api-testing-enhancements.example.spec.ts
 */

import {expect, test} from '@playwright/test';
import {ApiValidator} from '../../src/utils/apiValidator';
import {Contract, ContractTesting} from '../../src/utils/contractTesting';
import {ApiMockServer} from '../../src/utils/apiMockServer';

test.describe('API Testing Enhancements Examples', () => {
    let apiValidator: ApiValidator;
    let contractTesting: ContractTesting;
    let apiMockServer: ApiMockServer;

    test.beforeEach(() => {
        apiValidator = new ApiValidator();
        contractTesting = new ContractTesting();
        apiMockServer = new ApiMockServer();
    });

    test('should validate request against schema', () => {
        const requestBody = {
            title: 'Test Post',
            body: 'Test body',
            userId: 1
        };

        const schema = {
            type: 'object',
            required: ['title', 'body', 'userId'],
            properties: {
                title: {type: 'string'},
                body: {type: 'string'},
                userId: {type: 'number'}
            }
        };

        const result = apiValidator['validateSchema'](requestBody, schema);
        expect(result.valid).toBe(true);
        expect(result.errors).toHaveLength(0);
    });

    test('should detect missing required fields', () => {
        const requestBody = {
            title: 'Test Post'
            // missing body and userId
        };

        const schema = {
            type: 'object',
            required: ['title', 'body', 'userId'],
            properties: {
                title: {type: 'string'},
                body: {type: 'string'},
                userId: {type: 'number'}
            }
        };

        const result = apiValidator['validateSchema'](requestBody, schema);
        expect(result.valid).toBe(false);
        expect(result.errors.length).toBeGreaterThan(0);
    });

    test('should detect type mismatches', () => {
        const requestBody = {
            title: 'Test Post',
            body: 'Test body',
            userId: 'not-a-number' // should be number
        };

        const schema = {
            type: 'object',
            required: ['title', 'body', 'userId'],
            properties: {
                title: {type: 'string'},
                body: {type: 'string'},
                userId: {type: 'number'}
            }
        };

        const result = apiValidator['validateSchema'](requestBody, schema);
        expect(result.valid).toBe(false);
    });

    test('should register and retrieve contracts', () => {
        const contract: Contract = {
            name: 'GetPost',
            method: 'GET',
            path: '/posts/1',
            responseSchema: {
                type: 'object',
                required: ['id', 'title', 'body'],
                properties: {
                    id: {type: 'number'},
                    title: {type: 'string'},
                    body: {type: 'string'}
                }
            },
            statusCode: 200
        };

        contractTesting.registerContract(contract);
        const retrieved = contractTesting.getContract('GetPost');

        expect(retrieved).toBeDefined();
        expect(retrieved?.name).toBe('GetPost');
        expect(retrieved?.method).toBe('GET');
    });

    test('should register multiple contracts', () => {
        const contracts: Contract[] = [
            {
                name: 'GetPosts',
                method: 'GET',
                path: '/posts',
                responseSchema: {type: 'array'},
                statusCode: 200
            },
            {
                name: 'CreatePost',
                method: 'POST',
                path: '/posts',
                requestSchema: {type: 'object'},
                responseSchema: {type: 'object'},
                statusCode: 201
            }
        ];

        contractTesting.registerContracts(contracts);
        const allContracts = contractTesting.getAllContracts();

        expect(allContracts.size).toBe(2);
    });

    test('should get verification summary', async () => {
        const contract: Contract = {
            name: 'TestContract',
            method: 'GET',
            path: '/test',
            responseSchema: {type: 'object'},
            statusCode: 200
        };

        contractTesting.registerContract(contract);

        // Simulate verification results
        const mockResponse = {
            status: () => 200,
            json: async () => ({id: 1, name: 'Test'})
        };

        await contractTesting.verifyContract('TestContract', mockResponse as any);

        const summary = contractTesting.getVerificationSummary();
        expect(summary.total).toBe(1);
        expect(summary.passed).toBe(1);
        expect(summary.passRate).toBe(100);
    });

    test('should register mock routes', () => {
        const mockRoute = {
            method: 'GET',
            path: '/api/users',
            response: {
                status: 200,
                body: {id: 1, name: 'John'}
            }
        };

        apiMockServer.registerRoute(mockRoute);
        const routes = apiMockServer.getAllRoutes();

        expect(routes).toHaveLength(1);
        expect(routes[0].method).toBe('GET');
    });

    test('should register multiple mock routes', () => {
        const mockRoutes = [
            {
                method: 'GET',
                path: '/api/users',
                response: {status: 200, body: []}
            },
            {
                method: 'POST',
                path: '/api/users',
                response: {status: 201, body: {id: 1}}
            }
        ];

        apiMockServer.registerRoutes(mockRoutes);
        const routes = apiMockServer.getAllRoutes();

        expect(routes).toHaveLength(2);
    });

    test('should verify request was made', () => {
        (apiMockServer as any).interceptedRequests.push({
            method: 'GET',
            url: 'https://api.example.com/users',
            timestamp: new Date()
        });

        const verified = apiMockServer.verifyRequestMade('GET', '/users');
        expect(verified).toBe(true);
    });

    test('should verify request count', () => {
        (apiMockServer as any).interceptedRequests.push(
            {method: 'GET', url: 'https://api.example.com/users', timestamp: new Date()},
            {method: 'GET', url: 'https://api.example.com/users', timestamp: new Date()}
        );

        const verified = apiMockServer.verifyRequestCount('GET', '/users', 2);
        expect(verified).toBe(true);
    });

    test('should get requests by method', () => {
        (apiMockServer as any).interceptedRequests.push(
            {method: 'GET', url: 'https://api.example.com/users', timestamp: new Date()},
            {method: 'POST', url: 'https://api.example.com/users', timestamp: new Date()}
        );

        const getRequests = apiMockServer.getRequestsByMethod('GET');
        expect(getRequests).toHaveLength(1);
    });

    test('should get requests by path', () => {
        (apiMockServer as any).interceptedRequests.push(
            {method: 'GET', url: 'https://api.example.com/users', timestamp: new Date()},
            {method: 'GET', url: 'https://api.example.com/posts', timestamp: new Date()}
        );

        const userRequests = apiMockServer.getRequestsByPath('/users');
        expect(userRequests).toHaveLength(1);
    });

    test('should clear intercepted requests', () => {
        (apiMockServer as any).interceptedRequests.push(
            {method: 'GET', url: 'https://api.example.com/users', timestamp: new Date()}
        );

        expect(apiMockServer.getRequestCount()).toBe(1);

        apiMockServer.clearInterceptedRequests();
        expect(apiMockServer.getRequestCount()).toBe(0);
    });

    test('should reset mock server', () => {
        apiMockServer.registerRoute({
            method: 'GET',
            path: '/api/users',
            response: {status: 200, body: []}
        });

        (apiMockServer as any).interceptedRequests.push(
            {method: 'GET', url: 'https://api.example.com/users', timestamp: new Date()}
        );

        apiMockServer.reset();

        expect(apiMockServer.getAllRoutes()).toHaveLength(0);
        expect(apiMockServer.getRequestCount()).toBe(0);
    });

    test('should validate enum values', () => {
        const data = 'invalid';
        const schema = {
            enum: ['active', 'inactive', 'pending']
        };

        const result = apiValidator['validateSchema'](data, schema);
        expect(result.valid).toBe(false);
    });

    test('should validate number ranges', () => {
        const data = 150;
        const schema = {
            type: 'number',
            minimum: 0,
            maximum: 100
        };

        const result = apiValidator['validateSchema'](data, schema);
        expect(result.valid).toBe(false);
    });

    test('should validate string length', () => {
        const data = 'ab';
        const schema = {
            type: 'string',
            minLength: 3,
            maxLength: 10
        };

        const result = apiValidator['validateSchema'](data, schema);
        expect(result.valid).toBe(false);
    });
});

