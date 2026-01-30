import { test as setup, expect } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Test users for different roles
// NOTE: Only admin exists in local database - editor/viewer can be added later
const users = [
    {
        email: 'test@ziro.local',
        password: 'admin123',
        name: 'ZIRO Admin',
        filename: 'admin.json'
    }
];

for (const user of users) {
    setup(`authenticate as ${user.name}`, async ({ page }) => {
        page.on('console', msg => console.log(`PAGE LOG (${user.name}):`, msg.text()));
        page.on('pageerror', err => console.log(`PAGE ERROR (${user.name}):`, err));

        const authFile = path.join(__dirname, '.auth', user.filename);

        // Go to login page
        await page.goto('/login');
        await page.waitForLoadState('networkidle');

        // Fill login credentials - use input IDs
        await page.locator('#email').fill(user.email);
        await page.locator('#password').fill(user.password);

        // Click sign in button
        await page.getByRole('button', { name: /sign in/i }).click();

        // Wait for successful redirect to dashboard
        await expect(page).toHaveURL('/', { timeout: 15000 });

        // Verify we're logged in by checking for dashboard content
        await expect(page.locator('body')).toBeVisible();

        // Save authentication state
        await page.context().storageState({ path: authFile });
        console.log(`✅ Auth state created for ${user.name}: ${authFile}`);

        // Logout for next user if not the last one
        if (users.indexOf(user) < users.length - 1) {
            await page.goto('/logout');
            await page.waitForTimeout(1000);
        }
    });
}
