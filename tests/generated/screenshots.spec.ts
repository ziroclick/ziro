import { test, expect } from '@playwright/test';

test.describe('Play Store Screenshot Generation', () => {
    // Mobile viewport (iPhone 12 Pro)
    test.use({ viewport: { width: 390, height: 844 } });

    test('capture production screenshots', async ({ page }) => {
        // 1. Landing / Login
        await page.goto('http://localhost:5173/login');
        await page.waitForTimeout(1000); // Wait for animations
        await page.screenshot({ path: '/home/dev/Desktop/vicin/playstore-assets/screenshots/01_login.png' });

        // 2. Inject Auth State (Demo User)
        const authState = {
            state: {
                token: 'demo-token',
                user: {
                    id: 'demo-user-1',
                    email: 'demo@vicin.app',
                    name: 'Demo Admin',
                    role: 'admin',
                    unit: { id: 'u1', code: '1A', type: 'apartment' },
                    tenant_id: 'demo-community',
                    isAuthenticated: true // Ensure this checks out with store logic
                },
                community: {
                    id: 'demo-community',
                    name: 'Residencial Las Flores',
                    invite_code: 'DEMO123',
                    units_created: 24,
                    database_id: 'local-db'
                },
                isAuthenticated: true
            },
            version: 0
        };

        await page.evaluate((state) => {
            localStorage.setItem('vicin-auth', JSON.stringify(state));
        }, authState);

        // 3. Dashboard
        await page.goto('http://localhost:5173/dashboard');
        await page.waitForSelector('text=Residencial Las Flores'); // Wait for content
        await page.waitForTimeout(2000); // Wait for charts/data to load
        await page.screenshot({ path: '/home/dev/Desktop/vicin/playstore-assets/screenshots/02_dashboard.png' });

        // 4. Menu / Navigation (if applicable) or Profile
        await page.goto('http://localhost:5173/profile');
        await page.waitForTimeout(1000);
        await page.screenshot({ path: '/home/dev/Desktop/vicin/playstore-assets/screenshots/03_profile.png' });

        // 5. Subscription / Pricing (Onboarding End)
        // We can simulate the onboarding subscription step by visiting the component in isolation if we had a storybook,
        // but here we might just have to skip it or try to force the route.
        // The route /onboarding exists.
        // Let's try to capture the "Create Community" start
        await page.evaluate(() => localStorage.removeItem('vicin-auth')); // clear auth
        await page.goto('http://localhost:5173/onboarding');
        await page.waitForTimeout(1000);
        await page.screenshot({ path: '/home/dev/Desktop/vicin/playstore-assets/screenshots/04_onboarding.png' });
    });
});
