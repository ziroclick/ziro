#!/usr/bin/env node
/**
 * Multi-Role Authentication Setup for QA Framework
 * Creates auth states for different user roles to bypass login in tests
 */

import { chromium, BrowserContext, Page } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const authDir = path.join(__dirname, '../e2e/.auth');

interface User {
    email: string;
    password: string;
    name: string;
    role: string;
    filename: string;
}

// Test users for different roles
const users: User[] = [
    {
        email: 'admin@ziro.local',
        password: 'admin123',
        name: 'ZIRO Admin',
        role: 'admin',
        filename: 'admin.json'
    },
    {
        email: 'editor@ziro.local',
        password: 'editor123',
        name: 'ZIRO Editor',
        role: 'editor',
        filename: 'editor.json'
    },
    {
        email: 'viewer@ziro.local',
        password: 'viewer123',
        name: 'ZIRO Viewer',
        role: 'viewer',
        filename: 'viewer.json'
    }
];

async function createAuthState(user: User, baseUrl: string = 'http://localhost:3000') {
    console.log(`🔐 Creating auth state for ${user.name} (${user.role})...`);
    
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
        // Go to login page
        await page.goto(`${baseUrl}/login`);
        await page.waitForLoadState('networkidle');

        // Fill login credentials
        await page.getByPlaceholder(/email/i).fill(user.email);
        await page.getByPlaceholder(/password/i).fill(user.password);

        // Click sign in button
        await page.getByRole('button', { name: /sign in/i }).click();

        // Wait for successful redirect to dashboard
        await page.waitForURL('/', { timeout: 15000 });
        
        // Verify we're logged in by checking for dashboard content
        await page.locator('body').waitFor({ state: 'visible' });

        // Save authentication state
        const authFile = path.join(authDir, user.filename);
        await context.storageState({ path: authFile });
        
        console.log(`✅ Auth state saved: ${authFile}`);
        
    } catch (error) {
        console.error(`❌ Failed to create auth state for ${user.email}:`, error);
        throw error;
    } finally {
        await browser.close();
    }
}

async function ensureAuthDir() {
    const fs = await import('fs/promises');
    try {
        await fs.mkdir(authDir, { recursive: true });
        console.log(`📁 Auth directory ready: ${authDir}`);
    } catch (error) {
        console.error(`❌ Failed to create auth directory:`, error);
        throw error;
    }
}

async function main() {
    const baseUrl = process.argv[2] || 'http://localhost:3000';
    
    console.log('🚀 Multi-Role Auth Setup for QA Framework');
    console.log(`📍 Target: ${baseUrl}`);
    console.log('');

    try {
        // Ensure auth directory exists
        await ensureAuthDir();

        // Create auth states for all users
        for (const user of users) {
            await createAuthState(user, baseUrl);
            // Small delay between users to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 1000));
        }

        console.log('');
        console.log('✨ All auth states created successfully!');
        console.log('');
        console.log('📋 Available auth files:');
        users.forEach(user => {
            console.log(`  - ${user.filename} (${user.role}: ${user.email})`);
        });
        console.log('');
        console.log('💡 Usage in test suites:');
        console.log('  config:');
        console.log('    auth: e2e/.auth/admin.json    # For admin tests');
        console.log('    auth: e2e/.auth/editor.json   # For editor tests');
        console.log('    auth: e2e/.auth/viewer.json   # For viewer tests');
        
    } catch (error) {
        console.error('💥 Auth setup failed:', error);
        process.exit(1);
    }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
    main();
}

export { createAuthState, users };
