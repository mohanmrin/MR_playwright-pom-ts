/**
 * @fileoverview Type Definitions for the Playwright POM Framework
 * @description Centralized types for type safety across the framework.
 * @module types/index
 * @author Vicky
 * @version 1.0.0
 */

import type {APIRequestContext, BrowserContext, Locator, Page} from '@playwright/test';

// ============ User Types ============

/**
 * User data interface
 *
 * @interface User
 * @property {string} username - User's username
 * @property {string} password - User's password
 * @property {string} [email] - User's email address
 * @property {string} [firstName] - User's first name
 * @property {string} [lastName] - User's last name
 * @property {UserRole} [role] - User's role
 */
export interface User {
    username: string;
    password: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    role?: UserRole;
}

/**
 * User role type
 * @typedef {'admin' | 'user' | 'guest'} UserRole
 */
export type UserRole = 'admin' | 'user' | 'guest';

// ============ Environment Types ============

/**
 * Environment type
 * @typedef {'dev' | 'staging' | 'production'} Environment
 */
export type Environment = 'dev' | 'staging' | 'production';

/**
 * Environment configuration interface
 *
 * @interface EnvironmentConfig
 * @property {Environment} name - Environment name
 * @property {string} baseUrl - Base URL for the environment
 * @property {string} apiUrl - API URL for the environment
 * @property {number} timeout - Default timeout in milliseconds
 * @property {number} retries - Number of test retries
 */
export interface EnvironmentConfig {
    name: Environment;
    baseUrl: string;
    apiUrl: string;
    timeout: number;
    retries: number;
}

// ============ Test Data Types ============

/**
 * Generic test data wrapper
 *
 * @interface TestData
 * @template T - Data type
 * @property {string} id - Unique identifier
 * @property {string} name - Test data name
 * @property {T} data - Actual test data
 * @property {string[]} [tags] - Optional tags for filtering
 */
export interface TestData<T = unknown> {
    id: string;
    name: string;
    data: T;
    tags?: string[];
}

/**
 * Product data interface
 *
 * @interface ProductData
 * @property {string} id - Product ID
 * @property {string} name - Product name
 * @property {number} price - Product price
 * @property {string} [description] - Product description
 * @property {string} [category] - Product category
 * @property {boolean} inStock - Whether product is in stock
 */
export interface ProductData {
    id: string;
    name: string;
    price: number;
    description?: string;
    category?: string;
    inStock: boolean;
}

/**
 * Todo item interface
 *
 * @interface TodoItem
 * @property {string} [id] - Todo ID
 * @property {string} title - Todo title
 * @property {boolean} completed - Whether todo is completed
 * @property {Date} [createdAt] - Creation timestamp
 */
export interface TodoItem {
    id?: string;
    title: string;
    completed: boolean;
    createdAt?: Date;
}

/**
 * Cart item interface
 *
 * @interface CartItem
 * @property {string} productId - Product ID
 * @property {number} quantity - Item quantity
 * @property {number} price - Item price
 */
export interface CartItem {
    productId: string;
    quantity: number;
    price: number;
}

/**
 * Order data interface
 *
 * @interface OrderData
 * @property {string} [orderId] - Order ID
 * @property {CartItem[]} items - Order items
 * @property {number} total - Order total
 * @property {Address} shippingAddress - Shipping address
 * @property {Address} [billingAddress] - Billing address
 * @property {PaymentMethod} paymentMethod - Payment method
 */
export interface OrderData {
    orderId?: string;
    items: CartItem[];
    total: number;
    shippingAddress: Address;
    billingAddress?: Address;
    paymentMethod: PaymentMethod;
}

/**
 * Address interface
 *
 * @interface Address
 * @property {string} street - Street address
 * @property {string} city - City
 * @property {string} state - State/Province
 * @property {string} zipCode - ZIP/Postal code
 * @property {string} country - Country
 */
export interface Address {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
}

/**
 * Payment method type
 * @typedef {'credit_card' | 'paypal' | 'bank_transfer'} PaymentMethod
 */
export type PaymentMethod = 'credit_card' | 'paypal' | 'bank_transfer';

// ============ API Types ============

/**
 * API response interface
 *
 * @interface ApiResponse
 * @template T - Response data type
 * @property {number} status - HTTP status code
 * @property {string} statusText - HTTP status text
 * @property {T} data - Response data
 * @property {Record<string, string>} headers - Response headers
 */
export interface ApiResponse<T = unknown> {
    status: number;
    statusText: string;
    data: T;
    headers: Record<string, string>;
}

/**
 * API error interface
 *
 * @interface ApiError
 * @property {number} status - HTTP status code
 * @property {string} message - Error message
 * @property {string} [code] - Error code
 * @property {unknown} [details] - Additional error details
 */
export interface ApiError {
    status: number;
    message: string;
    code?: string;
    details?: unknown;
}

// ============ Page Object Types ============

/**
 * Page object options interface
 *
 * @interface PageObjectOptions
 * @property {Page} page - Playwright page instance
 * @property {BrowserContext} [context] - Browser context
 * @property {string} [baseUrl] - Base URL
 */
export interface PageObjectOptions {
    page: Page;
    context?: BrowserContext;
    baseUrl?: string;
}

/**
 * Component options interface
 *
 * @interface ComponentOptions
 * @property {Page} page - Playwright page instance
 * @property {string} [rootSelector] - Root element selector
 */
export interface ComponentOptions {
    page: Page;
    rootSelector?: string;
}

// ============ Fixture Types ============

/**
 * Auth fixture interface
 *
 * @interface AuthFixture
 * @property {Page} authenticatedPage - Pre-authenticated page
 * @property {BrowserContext} authContext - Authenticated context
 * @property {User} user - Current user
 */
export interface AuthFixture {
    authenticatedPage: Page;
    authContext: BrowserContext;
    user: User;
}

/**
 * API fixture interface
 *
 * @interface ApiFixture
 * @property {APIRequestContext} apiContext - API request context
 * @property {string} apiBaseUrl - API base URL
 */
export interface ApiFixture {
    apiContext: APIRequestContext;
    apiBaseUrl: string;
}

/**
 * Test fixtures interface
 *
 * @interface TestFixtures
 * @property {AuthFixture} auth - Auth fixture
 * @property {ApiFixture} api - API fixture
 * @property {TestDataManager} testData - Test data manager
 */
export interface TestFixtures {
    auth: AuthFixture;
    api: ApiFixture;
    testData: TestDataManager;
}

/**
 * Test data manager interface
 *
 * @interface TestDataManager
 */
export interface TestDataManager {
    /**
     * Get user data
     * @param {UserRole} [role] - User role
     * @returns {User} User data
     */
    getUser(role?: UserRole): User;

    /**
     * Get product data
     * @param {string} [id] - Product ID
     * @returns {ProductData} Product data
     */
    getProduct(id?: string): ProductData;

    /**
     * Get todo item
     * @returns {TodoItem} Todo item
     */
    getTodo(): TodoItem;

    /**
     * Generate unique ID
     * @returns {string} Unique ID
     */
    generateUniqueId(): string;
}

// ============ Logger Types ============

/**
 * Log level type
 * @typedef {'debug' | 'info' | 'warn' | 'error'} LogLevel
 */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

/**
 * Log entry interface
 *
 * @interface LogEntry
 * @property {Date} timestamp - Log timestamp
 * @property {LogLevel} level - Log level
 * @property {string} message - Log message
 * @property {Record<string, unknown>} [context] - Additional context
 */
export interface LogEntry {
    timestamp: Date;
    level: LogLevel;
    message: string;
    context?: Record<string, unknown>;
}

// ============ Accessibility Types ============

/**
 * Accessibility violation interface
 *
 * @interface A11yViolation
 * @property {string} id - Violation ID
 * @property {'minor' | 'moderate' | 'serious' | 'critical'} impact - Impact level
 * @property {string} description - Violation description
 * @property {string} help - Help text
 * @property {string} helpUrl - URL to more information
 * @property {A11yNode[]} nodes - Affected nodes
 */
export interface A11yViolation {
    id: string;
    impact: 'minor' | 'moderate' | 'serious' | 'critical';
    description: string;
    help: string;
    helpUrl: string;
    nodes: A11yNode[];
}

/**
 * Accessibility node interface
 *
 * @interface A11yNode
 * @property {string} html - HTML of the node
 * @property {string[]} target - CSS selectors targeting the node
 * @property {string} [failureSummary] - Summary of the failure
 */
export interface A11yNode {
    html: string;
    target: string[];
    failureSummary?: string;
}

// ============ Visual Testing Types ============

/**
 * Screenshot options interface
 *
 * @interface ScreenshotOptions
 * @property {boolean} [fullPage] - Capture full page
 * @property {Object} [clip] - Clip region
 * @property {Locator[]} [mask] - Elements to mask
 * @property {number} [maxDiffPixels] - Maximum different pixels
 * @property {number} [threshold] - Comparison threshold
 */
export interface ScreenshotOptions {
    fullPage?: boolean;
    clip?: { x: number; y: number; width: number; height: number };
    mask?: Locator[];
    maxDiffPixels?: number;
    threshold?: number;
}

// ============ Network Types ============

/**
 * Mock route interface
 *
 * @interface MockRoute
 * @property {string | RegExp} url - URL pattern to match
 * @property {string} [method] - HTTP method
 * @property {number} [status] - Response status code
 * @property {unknown} [body] - Response body
 * @property {Record<string, string>} [headers] - Response headers
 */
export interface MockRoute {
    url: string | RegExp;
    method?: string;
    status?: number;
    body?: unknown;
    headers?: Record<string, string>;
}

// ============ Data-Driven Testing Types ============

/**
 * Supported data source types for data-driven testing
 * @typedef {'json' | 'csv' | 'excel' | 'db'} DataSourceType
 */
export type DataSourceType = 'json' | 'csv' | 'excel' | 'db';

/**
 * Test data scenario for todo testing
 *
 * @interface TodoTestData
 * @property {string} id - Test case ID
 * @property {string} testName - Test name
 * @property {string} todoTitle - Todo title to add
 * @property {string} [todoDescription] - Todo description
 * @property {boolean} shouldComplete - Whether to complete the todo
 * @property {number} expectedCount - Expected todo count
 * @property {string[]} [tags] - Test tags
 * @property {boolean} enabled - Whether test is enabled
 */
export interface TodoTestData {
    id: string;
    testName: string;
    todoTitle: string;
    todoDescription?: string;
    shouldComplete: boolean;
    expectedCount: number;
    tags?: string[];
    enabled: boolean;
}

/**
 * Test data scenario for user testing
 *
 * @interface UserTestData
 * @property {string} id - Test case ID
 * @property {string} testName - Test name
 * @property {string} username - Username to test
 * @property {string} password - Password to test
 * @property {string} [email] - Email address
 * @property {UserRole} role - User role
 * @property {'success' | 'failure'} expectedResult - Expected result
 * @property {string} [errorMessage] - Expected error message
 * @property {boolean} enabled - Whether test is enabled
 */
export interface UserTestData {
    id: string;
    testName: string;
    username: string;
    password: string;
    email?: string;
    role: UserRole;
    expectedResult: 'success' | 'failure';
    errorMessage?: string;
    enabled: boolean;
}

/**
 * Test data scenario for API testing
 *
 * @interface ApiTestData
 * @property {string} id - Test case ID
 * @property {string} testName - Test name
 * @property {string} endpoint - API endpoint
 * @property {'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'} method - HTTP method
 * @property {Record<string, unknown>} [requestBody] - Request body
 * @property {number} expectedStatus - Expected status code
 * @property {string[]} [expectedResponseKeys] - Expected response keys
 * @property {Record<string, string>} [headers] - Request headers
 * @property {boolean} enabled - Whether test is enabled
 */
export interface ApiTestData {
    id: string;
    testName: string;
    endpoint: string;
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    requestBody?: Record<string, unknown>;
    expectedStatus: number;
    expectedResponseKeys?: string[];
    headers?: Record<string, string>;
    enabled: boolean;
}

/**
 * Generic test data wrapper
 *
 * @interface TestDataRow
 * @template T - Data type
 * @property {string} id - Row ID
 * @property {string} testName - Test name
 * @property {T} data - Test data
 * @property {boolean} enabled - Whether enabled
 * @property {string[]} [tags] - Tags
 */
export interface TestDataRow<T = unknown> {
    id: string;
    testName: string;
    data: T;
    enabled: boolean;
    tags?: string[];
}

/**
 * Data reader interface for all data sources
 *
 * @interface IDataReader
 */
export interface IDataReader {
    /**
     * Read all test data from the source
     * @template T - Data type
     * @returns {Promise<T[]>} All data
     */
    readAll<T>(): Promise<T[]>;

    /**
     * Read test data by ID
     * @template T - Data type with id property
     * @param {string} id - Record ID
     * @returns {Promise<T | null>} Data or null
     */
    readById<T extends { id: string }>(id: string): Promise<T | null>;

    /**
     * Read test data filtered by a condition
     * @template T - Data type
     * @param {Partial<T>} filter - Filter criteria
     * @returns {Promise<T[]>} Filtered data
     */
    readFiltered<T>(filter: Partial<T>): Promise<T[]>;

    /**
     * Read enabled test data only
     * @template T - Data type with optional enabled property
     * @returns {Promise<T[]>} Enabled data
     */
    readEnabled<T extends { enabled?: boolean }>(): Promise<T[]>;

    /**
     * Check if the data source is available
     * @returns {Promise<boolean>} Availability status
     */
    isAvailable(): Promise<boolean>;
}

/**
 * Data provider result with metadata
 *
 * @interface DataProviderResult
 * @template T - Data type
 * @property {T[]} data - Loaded data
 * @property {DataSourceType} source - Data source type
 * @property {string} filePath - File path
 * @property {Date} loadedAt - Load timestamp
 * @property {number} totalCount - Total record count
 * @property {number} enabledCount - Enabled record count
 */
export interface DataProviderResult<T> {
    data: T[];
    source: DataSourceType;
    filePath: string;
    loadedAt: Date;
    totalCount: number;
    enabledCount: number;
}

// ============ MCP (Model Context Protocol) Types ============

/**
 * MCP tool capabilities
 * @typedef {'core' | 'pdf' | 'vision' | 'testing' | 'tracing'} MCPToolCapability
 */
export type MCPToolCapability = 'core' | 'pdf' | 'vision' | 'testing' | 'tracing';

/**
 * MCP server configuration
 *
 * @interface MCPServerConfig
 * @property {Object} [browser] - Browser configuration
 * @property {Object} [server] - Server configuration
 * @property {MCPToolCapability[]} [capabilities] - Enabled capabilities
 * @property {boolean} [saveSession] - Save session
 * @property {boolean} [saveTrace] - Save trace
 * @property {string} [outputDir] - Output directory
 */
export interface MCPServerConfig {
    browser?: {
        browserName?: 'chromium' | 'firefox' | 'webkit';
        headless?: boolean;
        cdpEndpoint?: string;
        remoteEndpoint?: string;
    };
    server?: {
        port?: number;
        host?: string;
        allowedHosts?: string[];
    };
    capabilities?: MCPToolCapability[];
    saveSession?: boolean;
    saveTrace?: boolean;
    outputDir?: string;
}

// ============ AI Agent Types ============

/**
 * Agent loop types supported by Playwright Test Agents
 * @typedef {'vscode' | 'claude' | 'opencode'} AgentLoopType
 */
export type AgentLoopType = 'vscode' | 'claude' | 'opencode';

/**
 * Agent types available in Playwright
 * @typedef {'planner' | 'generator' | 'healer'} AgentType
 */
export type AgentType = 'planner' | 'generator' | 'healer';

/**
 * Accessibility snapshot for AI agents
 *
 * @interface AccessibilitySnapshot
 * @property {string} role - ARIA role
 * @property {string} name - Accessible name
 * @property {string} [value] - Current value
 * @property {string} [description] - Description
 * @property {AccessibilitySnapshot[]} [children] - Child elements
 */
export interface AccessibilitySnapshot {
    role: string;
    name: string;
    value?: string;
    description?: string;
    children?: AccessibilitySnapshot[];
}

/**
 * Discovered element for AI agent analysis
 *
 * @interface DiscoveredElement
 * @property {string} role - ARIA role
 * @property {string} name - Element name
 * @property {string} locator - Playwright locator
 * @property {boolean} isInteractive - Is interactive
 * @property {Object} [boundingBox] - Bounding box
 */
export interface DiscoveredElement {
    role: string;
    name: string;
    locator: string;
    isInteractive: boolean;
    boundingBox?: { x: number; y: number; width: number; height: number };
}

/**
 * AI agent test plan
 *
 * @interface AITestPlan
 * @property {string} title - Plan title
 * @property {string} description - Plan description
 * @property {AITestScenario[]} scenarios - Test scenarios
 * @property {string} seedTestPath - Seed test path
 * @property {Date} generatedAt - Generation timestamp
 */
export interface AITestPlan {
    title: string;
    description: string;
    scenarios: AITestScenario[];
    seedTestPath: string;
    generatedAt: Date;
}

/**
 * AI test scenario
 *
 * @interface AITestScenario
 * @property {string} id - Scenario ID
 * @property {string} name - Scenario name
 * @property {AITestStep[]} steps - Test steps
 * @property {string[]} expectedResults - Expected results
 */
export interface AITestScenario {
    id: string;
    name: string;
    steps: AITestStep[];
    expectedResults: string[];
}

/**
 * AI test step
 *
 * @interface AITestStep
 * @property {'navigate' | 'click' | 'type' | 'select' | 'hover' | 'wait' | 'assert'} action - Action type
 * @property {string} [target] - Target element
 * @property {string} [value] - Input value
 * @property {string} description - Step description
 */
export interface AITestStep {
    action: 'navigate' | 'click' | 'type' | 'select' | 'hover' | 'wait' | 'assert';
    target?: string;
    value?: string;
    description: string;
}

