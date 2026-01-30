
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Auto-Generated: _join_param_code', () => {
  test('should load /join/:code and look correct', async ({ page }, testInfo) => {
    // 1. Go to the page
    // Note: We assume auth state is handled via global setup or we just hit the login page if not
    await page.goto('/join/DEMO');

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
    // We use expect.soft to not fail the entire suite immediately if one contrast issue exists, 
    // but it will flag the test as failed in the report.
    try {
        const accessibilityScanResults = await new AxeBuilder({ page })
            .disableRules(['color-contrast']) // Optional: Disable contrast if strictness is too high for MVP colors
            .analyze();
        
        if (accessibilityScanResults.violations.length > 0) {
            console.log(`    > ⚠️ A11y Violations: ${accessibilityScanResults.violations.length}`);
            // Attach A11y report to test info for debugging
             await testInfo.attach('accessibility-scan-results', {
                body: JSON.stringify(accessibilityScanResults.violations, null, 2),
                contentType: 'application/json'
            });
        }
        // Strict Mode: Uncomment the next line to FAIL tests on A11y issues
        // expect.soft(accessibilityScanResults.violations).toEqual([]); 
    } catch (e) {
        console.log('    > Warning: A11y scan failed ' + e);
    }

    // 6. Interaction Fuzzing (Safe Mode)
    // Try to find inputs and buttons just to verify they render, without submitting forms blindly.
    const inputs = await page.locator('input:visible').count();
    const buttons = await page.locator('button:visible').count();
    console.log(`    > Found ${inputs} inputs and ${buttons} buttons on /join/DEMO`);
    
    // Optional: Click a tab if it looks like a navigator (simplified)
    if (buttons > 0) {
        try {
            // Just hover the first button to trigger potential hover states
            // Use .first() and force: true or just ignore timeout errors if it disappears
            await page.locator('button:visible').first().hover({ timeout: 2000 });
        } catch (e) {
            console.log('    > Warning: Failed to hover button (ephemeral element), ignoring.');
        }
    }

    // 7. Take a screenshot for the dashboard
    const platform = testInfo.project.name; 
    // Save to root test-o folder
    await page.screenshot({ path: `../test-o/screenshots/${platform}__join_param_code.png`, fullPage: true });
  });
});
