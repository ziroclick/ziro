import { chromium, BrowserContext, Page } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const authDir = path.join(__dirname, '.auth');

const users = [
    { email: 'admin@ziro.local', password: 'admin123', filename: 'admin.json' },
    { email: 'editor@ziro.local', password: 'admin123', filename: 'editor.json' },
    { email: 'viewer@ziro.local', password: 'admin123', filename: 'viewer.json' }
];

async function createAuthStates() {
    console.log('🚀 Creating auth states for QA Framework...');
    
    // Ensure auth directory exists
    const fs = await import('fs/promises');
    await fs.mkdir(authDir, { recursive: true });
    
    const browser = await chromium.launch({ headless: false }); // Use headed to see what's happening
    const context = await browser.newContext();
    const page = await context.newPage();

    try {
        for (const user of users) {
            console.log(`🔐 Creating auth state for ${user.email}...`);
            
            // Go to login page (assuming app is running on localhost:3000)
            await page.goto('http://localhost:3000/login');
            await page.waitForLoadState('networkidle');

            // Fill login credentials
            await page.getByPlaceholder(/email/i).fill(user.email);
            await page.getByPlaceholder(/password/i).fill(user.password);

            // Click sign in button
            await page.getByRole('button', { name: /sign in/i }).click();

            // Wait for successful redirect to dashboard
            await page.waitForURL('http://localhost:3000/', { timeout: 15000 });
            
            // Verify we're logged in
            await page.locator('body').waitFor({ state: 'visible' });

            // Save authentication state
            const authFile = path.join(authDir, user.filename);
            await context.storageState({ path: authFile });
            
            console.log(`✅ Auth state saved: ${authFile}`);
            
            // Logout for next user
            await page.goto('http://localhost:3000/logout');
            await page.waitForTimeout(1000);
        }
        
    } catch (error) {
        console.error('❌ Error creating auth states:', error);
    } finally {
        await browser.close();
    }
}

createAuthStates();
