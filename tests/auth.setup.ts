/**
 * Authentication Setup
 * Runs before tests that require authentication
 * Saves authentication state for reuse across tests
 */

import {expect, test as setup} from '@playwright/test';
import fs from 'fs';
import path from 'path';

const AUTH_FILE = '.auth/user.json';

setup('authenticate', async ({page}) => {
    // Ensure auth directory exists
    const authDir = path.dirname(AUTH_FILE);
    if (!fs.existsSync(authDir)) {
        fs.mkdirSync(authDir, {recursive: true});
    }

    // For the TodoMVC demo app, there's no actual login
    // This demonstrates the authentication setup pattern

    // In a real application, you would:
    // 1. Navigate to login page
    // 2. Fill in credentials
    // 3. Submit the form
    // 4. Wait for successful login
    // 5. Save the storage state

    /*
    const loginPage = new LoginPage(page);
    await loginPage.navigate();

    await loginPage.login(
      process.env.AUTH_USERNAME || 'testuser@example.com',
      process.env.AUTH_PASSWORD || 'password123'
    );

    // Wait for successful login
    await page.waitForURL('**\/dashboard');

    // Verify login was successful
    await expect(page.getByText('Welcome')).toBeVisible();
    */

    // For demo purposes, just navigate to the app
    await page.goto('https://demo.playwright.dev/todomvc');
    await expect(page).toHaveTitle(/TodoMVC/);

    // Save storage state (cookies, localStorage, sessionStorage)
    await page.context().storageState({path: AUTH_FILE});
});

setup('authenticate as admin', async ({page}) => {
    const adminAuthFile = '.auth/admin.json';

    // Ensure auth directory exists
    const authDir = path.dirname(adminAuthFile);
    if (!fs.existsSync(authDir)) {
        fs.mkdirSync(authDir, {recursive: true});
    }

    // In a real application with admin login:
    /*
    const loginPage = new LoginPage(page);
    await loginPage.navigate();

    await loginPage.login(
      process.env.ADMIN_USERNAME || 'admin@example.com',
      process.env.ADMIN_PASSWORD || 'adminpassword123'
    );

    await page.waitForURL('**\/admin/dashboard');
    */

    // For demo purposes
    await page.goto('https://demo.playwright.dev/todomvc');
    await expect(page).toHaveTitle(/TodoMVC/);

    await page.context().storageState({path: adminAuthFile});
});

