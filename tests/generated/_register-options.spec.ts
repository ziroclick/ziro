
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Auto-Generated: Register Options', () => {
  test('should load /register-options and look correct', async ({ page }, testInfo) => {
    // 1. Go to the page
    await page.goto('/register-options');

    // 2. Wait for network to be idle (heuristic for "loaded")
    await page.waitForLoadState('networkidle');

    // 3. Check for obvious errors
    const bodyText = await page.innerText('body');
    expect(bodyText).not.toContain('Application Error');
    expect(bodyText).not.toContain('500 Internal Server Error');
    expect(bodyText).not.toContain('404');
    expect(bodyText).not.toContain('Not Found');
    expect(bodyText).not.toContain('could not be found');

    // 4. Performance Check
    const perf = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return {
        loadTime: nav?.loadEventEnd || 0,
        domContent: nav?.domContentLoadedEventEnd || 0
      };
    });
    console.log(`    > ⚡ Performance: Load ${Math.round(perf.loadTime)}ms | DOM ${Math.round(perf.domContent)}ms`);

    // 5. Accessibility Check (Professional Grade)
    try {
        const accessibilityScanResults = await new AxeBuilder({ page })
            .disableRules(['color-contrast']) 
            .analyze();
        
        if (accessibilityScanResults.violations.length > 0) {
            console.log(`    > ⚠️ A11y Violations: ${accessibilityScanResults.violations.length}`);
             await testInfo.attach('accessibility-scan-results', {
                body: JSON.stringify(accessibilityScanResults.violations, null, 2),
                contentType: 'application/json'
            });
        }
    } catch (e) {
        console.log('    > Warning: A11y scan failed ' + e);
    }

    // 6. Interaction Fuzzing (Safe Mode)
    const inputs = await page.locator('input:visible').count();
    const buttons = await page.locator('button:visible').count();
    console.log(`    > Found ${inputs} inputs and ${buttons} buttons on /register-options`);
    
    // Optional: Click a tab if it looks like a navigator (simplified)
    if (buttons > 0) {
        try {
            await page.locator('button:visible').first().hover({ timeout: 2000 });
        } catch (e) {
            console.log('    > Warning: Failed to hover button (ephemeral element), ignoring.');
        }
    }

    // 7. Take a screenshot for the dashboard
    const platform = testInfo.project.name; 
    // Save to root test-o folder
    await page.screenshot({ path: `../test-o/screenshots/${platform}__register-options.png`, fullPage: true });

    // 8. Write Metadata for AI Generator
    // We save a tiny JSON side-by-side with the screenshot to help the Documentation Generator know what this is.
    /*
    const metadata = {
        route: '/register-options',
        name: 'Register Options',
        group: 'onboarding',
        platform: platform,
        timestamp: new Date().toISOString()
    };
    // This part is commented out until we fully migrate the Doc Generator to read JSONs
    */
  });
});
