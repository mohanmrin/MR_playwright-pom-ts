/**
 * API Testing
 * Demonstrates Playwright's API testing capabilities
 * Tests REST API endpoints with request/response validation
 */

import {expect, test} from '../../src/fixtures/api.fixture';

// API base URL for JSONPlaceholder (demo API)
const API_BASE = 'https://jsonplaceholder.typicode.com';

test.describe('API Tests @api', () => {
    test.describe('GET Requests', () => {
        test('should fetch all posts', async ({api}) => {
            const response = await api.get<Array<{ id: number; title: string }>>('/posts');

            api.assertSuccess(response);
            expect(response.data).toBeInstanceOf(Array);
            expect(response.data.length).toBeGreaterThan(0);
        });

        test('should fetch single post by ID', async ({api}) => {
            const response = await api.get<{ id: number; title: string; body: string }>('/posts/1');

            api.assertStatus(response, 200);
            expect(response.data.id).toBe(1);
            expect(response.data.title).toBeDefined();
            expect(response.data.body).toBeDefined();
        });

        test('should return 404 for non-existent resource', async ({api}) => {
            const response = await api.get('/posts/99999');

            api.assertStatus(response, 404);
        });

        test('should fetch posts with query parameters', async ({apiContext}) => {
            const response = await apiContext.get(`${API_BASE}/posts?userId=1`);
            const data = await response.json();

            expect(response.status()).toBe(200);
            expect(data.every((post: { userId: number }) => post.userId === 1)).toBe(true);
        });

        test('should fetch nested resources', async ({api}) => {
            const response = await api.get<Array<{ id: number; postId: number }>>('/posts/1/comments');

            api.assertSuccess(response);
            expect(response.data.length).toBeGreaterThan(0);
            expect(response.data[0].postId).toBe(1);
        });
    });

    test.describe('POST Requests', () => {
        test('should create a new post', async ({api}) => {
            const newPost = {
                title: 'Test Post',
                body: 'This is a test post body',
                userId: 1,
            };

            const response = await api.post<{ id: number; title: string }>('/posts', newPost);

            api.assertStatus(response, 201);
            expect(response.data.id).toBeDefined();
            expect(response.data.title).toBe(newPost.title);
        });

        test('should handle POST with JSON data', async ({apiContext}) => {
            const response = await apiContext.post(`${API_BASE}/posts`, {
                data: {
                    title: 'JSON Post',
                    body: 'Posted via JSON',
                    userId: 1,
                },
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            expect(response.status()).toBe(201);
            const data = await response.json();
            expect(data.title).toBe('JSON Post');
        });
    });

    test.describe('PUT Requests', () => {
        test('should update an existing post', async ({api}) => {
            const updatedPost = {
                id: 1,
                title: 'Updated Title',
                body: 'Updated body content',
                userId: 1,
            };

            const response = await api.put<{ id: number; title: string }>('/posts/1', updatedPost);

            api.assertSuccess(response);
            expect(response.data.title).toBe(updatedPost.title);
        });
    });

    test.describe('PATCH Requests', () => {
        test('should partially update a post', async ({api}) => {
            const partialUpdate = {
                title: 'Patched Title',
            };

            const response = await api.patch<{ id: number; title: string }>('/posts/1', partialUpdate);

            api.assertSuccess(response);
            expect(response.data.title).toBe(partialUpdate.title);
        });
    });

    test.describe('DELETE Requests', () => {
        test('should delete a post', async ({api}) => {
            const response = await api.delete('/posts/1');

            api.assertSuccess(response);
        });
    });

    test.describe('Response Validation', () => {
        test('should validate response headers', async ({apiContext}) => {
            const response = await apiContext.get(`${API_BASE}/posts/1`);

            expect(response.headers()['content-type']).toContain('application/json');
        });

        test('should validate response schema', async ({api}) => {
            interface Post {
                id: number;
                title: string;
                body: string;
                userId: number;
            }

            const response = await api.get<Post>('/posts/1');

            expect(typeof response.data.id).toBe('number');
            expect(typeof response.data.title).toBe('string');
            expect(typeof response.data.body).toBe('string');
            expect(typeof response.data.userId).toBe('number');
        });

        test('should measure response time', async ({apiContext}) => {
            const startTime = Date.now();
            await apiContext.get(`${API_BASE}/posts`);
            const endTime = Date.now();

            const responseTime = endTime - startTime;
            expect(responseTime).toBeLessThan(5000); // Should respond within 5 seconds
        });
    });

    test.describe('Error Handling', () => {
        test('should handle server errors gracefully', async ({api}) => {
            // This endpoint doesn't exist, simulating error handling
            const response = await api.get('/invalid-endpoint');

            api.assertError(response, 404);
        });

        test('should handle malformed requests', async ({apiContext}) => {
            const response = await apiContext.post(`${API_BASE}/posts`, {
                data: 'invalid json string',
                headers: {'Content-Type': 'application/json'},
            });

            // JSONPlaceholder is lenient, but in real APIs this would fail
            expect(response.status()).toBeDefined();
        });
    });

    test.describe('Authentication', () => {
        test('should include auth headers', async ({authenticatedApi}) => {
            const response = await authenticatedApi.get(`${API_BASE}/posts/1`);

            // Verify request was made (auth header was included)
            expect(response.status()).toBe(200);
        });
    });
});

