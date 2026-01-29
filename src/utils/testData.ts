/**
 * @fileoverview Test Data Manager for Centralized Test Data
 * @description Centralized test data management providing consistent test data across tests.
 * @module utils/testData
 * @author Vicky
 * @version 1.0.0
 */

import type {Address, OrderData, ProductData, TodoItem, User, UserRole} from '../types';

/**
 * Test Data Manager Class
 *
 * @class TestDataManager
 *
 * @description
 * TestDataManager provides centralized test data management with methods for
 * generating users, todos, products, addresses, and orders. Each instance
 * generates unique IDs to avoid test data collisions.
 *
 * ## Features:
 * - User data by role (user, admin, guest)
 * - Random user generation
 * - Todo item generation
 * - Product data generation
 * - Address data generation
 * - Order data generation
 * - Unique ID and password generation
 *
 * @example
 * const testData = new TestDataManager();
 * const user = testData.getUser('admin');
 * const todo = testData.getTodo();
 * const products = testData.getSampleProducts(5);
 *
 * @see {@link User} - User interface
 * @see {@link ProductData} - Product interface
 * @see {@link TodoItem} - Todo interface
 */
export class TestDataManager {
    /**
     * Unique ID for this test run instance
     * @private
     * @readonly
     * @type {string}
     */
    private readonly uniqueId: string;

    /**
     * Creates an instance of TestDataManager
     *
     * @constructor
     *
     * @example
     * const testData = new TestDataManager();
     */
    constructor() {
        // Generate unique ID for this test run
        this.uniqueId = Date.now().toString(36);
    }

    // ============ User Data ============

    /**
     * Get a test user by role
     *
     * @param {UserRole} [role='user'] - User role (user, admin, guest)
     * @returns {User} User object with credentials
     *
     * @example
     * const user = testData.getUser('user');
     * const admin = testData.getUser('admin');
     */
    getUser(role: UserRole = 'user'): User {
        const users: Record<UserRole, User> = {
            user: {
                username: `testuser_${this.uniqueId}@example.com`,
                password: 'TestPassword123!',
                email: `testuser_${this.uniqueId}@example.com`,
                firstName: 'Test',
                lastName: 'User',
                role: 'user',
            },
            admin: {
                username: `admin_${this.uniqueId}@example.com`,
                password: 'AdminPassword123!',
                email: `admin_${this.uniqueId}@example.com`,
                firstName: 'Admin',
                lastName: 'User',
                role: 'admin',
            },
            guest: {
                username: 'guest',
                password: '',
                role: 'guest',
            },
        };

        return users[role];
    }

    /**
     * Get a random user with generated credentials
     *
     * @returns {User} Randomly generated user
     *
     * @example
     * const randomUser = testData.getRandomUser();
     */
    getRandomUser(): User {
        return {
            username: `user_${this.generateUniqueId()}@example.com`,
            password: this.generatePassword(),
            email: `user_${this.generateUniqueId()}@example.com`,
            firstName: this.getRandomFirstName(),
            lastName: this.getRandomLastName(),
            role: 'user',
        };
    }

    // ============ Todo Data ============

    /**
     * Get a sample todo item with unique title
     *
     * @returns {TodoItem} Todo item
     *
     * @example
     * const todo = testData.getTodo();
     */
    getTodo(): TodoItem {
        return {
            title: `Todo ${this.generateUniqueId()}`,
            completed: false,
            createdAt: new Date(),
        };
    }

    /**
     * Get an array of sample todo items
     *
     * @param {number} [count=3] - Number of todos to return
     * @returns {TodoItem[]} Array of todo items
     *
     * @example
     * const todos = testData.getSampleTodos(5);
     */
    getSampleTodos(count: number = 3): TodoItem[] {
        const todos: TodoItem[] = [
            {title: 'Buy groceries', completed: false},
            {title: 'Walk the dog', completed: true},
            {title: 'Read a book', completed: false},
            {title: 'Exercise', completed: false},
            {title: 'Call mom', completed: true},
        ];

        return todos.slice(0, count);
    }

    // ============ Product Data ============

    /**
     * Get a sample product
     *
     * @param {string} [id] - Optional product ID
     * @returns {ProductData} Product data
     *
     * @example
     * const product = testData.getProduct();
     * const specificProduct = testData.getProduct('prod-123');
     */
    getProduct(id?: string): ProductData {
        return {
            id: id || this.generateUniqueId(),
            name: `Product ${this.generateUniqueId()}`,
            price: this.getRandomPrice(),
            description: 'This is a sample product description',
            category: this.getRandomCategory(),
            inStock: true,
        };
    }

    /**
     * Get an array of sample products
     *
     * @param {number} [count=5] - Number of products to generate
     * @returns {ProductData[]} Array of products
     *
     * @example
     * const products = testData.getSampleProducts(10);
     */
    getSampleProducts(count: number = 5): ProductData[] {
        return Array.from({length: count}, () => this.getProduct());
    }

    // ============ Address Data ============

    /**
     * Get a sample address
     *
     * @returns {Address} Address data
     *
     * @example
     * const address = testData.getAddress();
     */
    getAddress(): Address {
        return {
            street: '123 Test Street',
            city: 'Test City',
            state: 'TS',
            zipCode: '12345',
            country: 'USA',
        };
    }

    // ============ Order Data ============

    /**
     * Get a sample order with items
     *
     * @returns {OrderData} Order data with items
     *
     * @example
     * const order = testData.getOrder();
     */
    getOrder(): OrderData {
        return {
            orderId: this.generateUniqueId(),
            items: [
                {productId: this.generateUniqueId(), quantity: 2, price: 29.99},
                {productId: this.generateUniqueId(), quantity: 1, price: 49.99},
            ],
            total: 109.97,
            shippingAddress: this.getAddress(),
            paymentMethod: 'credit_card',
        };
    }

    // ============ Helper Methods ============

    /**
     * Generate a unique ID
     *
     * @returns {string} Unique ID string
     *
     * @example
     * const id = testData.generateUniqueId();
     */
    generateUniqueId(): string {
        return `${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 8)}`;
    }

    /**
     * Generate a random password
     *
     * @returns {string} Random 12-character password
     *
     * @example
     * const password = testData.generatePassword();
     */
    generatePassword(): string {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%';
        let password = '';
        for (let i = 0; i < 12; i++) {
            password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return password;
    }

    /**
     * Get a random price within range
     *
     * @param {number} [min=9.99] - Minimum price
     * @param {number} [max=999.99] - Maximum price
     * @returns {number} Random price with 2 decimal places
     *
     * @example
     * const price = testData.getRandomPrice(10, 100);
     */
    getRandomPrice(min: number = 9.99, max: number = 999.99): number {
        return Math.round((Math.random() * (max - min) + min) * 100) / 100;
    }

    /**
     * Get a random first name from predefined list
     *
     * @private
     * @returns {string} Random first name
     */
    private getRandomFirstName(): string {
        const names = ['John', 'Jane', 'Bob', 'Alice', 'Charlie', 'Diana', 'Eve', 'Frank'];
        return names[Math.floor(Math.random() * names.length)];
    }

    /**
     * Get a random last name from predefined list
     *
     * @private
     * @returns {string} Random last name
     */
    private getRandomLastName(): string {
        const names = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];
        return names[Math.floor(Math.random() * names.length)];
    }

    /**
     * Get a random product category from predefined list
     *
     * @private
     * @returns {string} Random category name
     */
    private getRandomCategory(): string {
        const categories = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Toys'];
        return categories[Math.floor(Math.random() * categories.length)];
    }
}

export default TestDataManager;

