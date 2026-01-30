/**
 * Test Executor
 * Converts parsed test definitions into Playwright actions and runs them
 */
import { chromium, Browser, BrowserContext, Page } from '@playwright/test';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import type {
    TestSuite,
    TestCase,
    TestStep,
    TestAssertion,
    TestResult,
    SuiteResult,
    StepResult,
    QAFrameworkConfig,
} from './types.js';

export class TestExecutor {
    private browser: Browser | null = null;
    private config: QAFrameworkConfig;

    constructor(config: QAFrameworkConfig) {
        this.config = config;
        this.ensureOutputDirs();
    }

    private ensureOutputDirs(): void {
        const dirs = [
            this.config.outputDir,
            join(this.config.outputDir, 'recordings'),
            join(this.config.outputDir, 'screenshots'),
            join(this.config.outputDir, 'reports'),
        ];
        dirs.forEach((dir) => {
            if (!existsSync(dir)) {
                mkdirSync(dir, { recursive: true });
            }
        });
    }

    async init(): Promise<void> {
        this.browser = await chromium.launch({
            headless: this.config.headless ?? true,
            slowMo: this.config.slowMo,
        });
    }

    async cleanup(): Promise<void> {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
        }
    }

    async runSuite(suite: TestSuite): Promise<SuiteResult> {
        if (!this.browser) {
            await this.init();
        }

        const startedAt = new Date().toISOString();
        const results: TestResult[] = [];

        console.log(`\n📦 Running suite: ${suite.suite}`);

        // Execute beforeAll steps once before running tests
        let authStatePath: string | undefined;
        if (suite.beforeAll && suite.beforeAll.length > 0) {
            console.log(`🔐 Running beforeAll setup (${suite.beforeAll.length} steps)`);
            if (!this.browser) {
                await this.init();
            }

            const baseUrl = suite.config?.baseUrl || this.config.baseUrl;
            const contextOptions: Record<string, unknown> = {
                baseURL: baseUrl,
                viewport: suite.config?.viewport || { width: 1280, height: 720 },
            };

            const context = await this.browser!.newContext(contextOptions);
            const page = await context.newPage();

            try {
                const screenshotDir = join(this.config.outputDir, 'screenshots');
                for (const step of suite.beforeAll) {
                    await this.executeStep(page, step, screenshotDir, 'beforeAll');
                }

                // Save authentication state for tests to reuse
                authStatePath = join(this.config.outputDir, 'auth-state.json');
                await context.storageState({ path: authStatePath });
                console.log(`✅ beforeAll setup completed, auth saved to ${authStatePath}`);
            } catch (error) {
                console.error(`❌ beforeAll setup failed:`, error);
                await context.close();
                throw error;
            }

            await context.close();
        }

        for (const test of suite.tests) {
            const result = await this.runTest(suite, test, authStatePath);
            results.push(result);
        }

        const finishedAt = new Date().toISOString();
        const passed = results.filter((r) => r.status === 'passed').length;
        const failed = results.filter((r) => r.status === 'failed').length;
        const skipped = results.filter((r) => r.status === 'skipped').length;

        return {
            suite: suite.suite,
            status: failed > 0 ? 'failed' : 'passed',
            duration: results.reduce((acc, r) => acc + r.duration, 0),
            tests: results,
            passed,
            failed,
            skipped,
            startedAt,
            finishedAt,
        };
    }

    private async runTest(suite: TestSuite, test: TestCase, authStatePath?: string): Promise<TestResult> {
        const startTime = Date.now();
        const stepResults: StepResult[] = [];
        let testStatus: 'passed' | 'failed' | 'skipped' = 'passed';
        let errorMessage: string | undefined;
        let videoPath: string | undefined;

        const baseUrl = suite.config?.baseUrl || this.config.baseUrl;
        const videoDir = join(this.config.outputDir, 'recordings');
        const screenshotDir = join(this.config.outputDir, 'screenshots');

        const contextOptions: Record<string, unknown> = {
            baseURL: baseUrl,
            viewport: suite.config?.viewport || { width: 1280, height: 720 },
        };

        // Video recording
        if (this.config.video === 'on' || suite.config?.video) {
            contextOptions.recordVideo = {
                dir: videoDir,
                size: { width: 1280, height: 720 },
            };
        }

        // Auth state - prioritize beforeAll auth over suite config auth
        if (authStatePath && existsSync(authStatePath)) {
            contextOptions.storageState = authStatePath;
            console.log(`🔐 Using beforeAll auth state: ${authStatePath}`);
        } else if (suite.config?.auth) {
            const authPath = typeof suite.config.auth === 'string'
                ? suite.config.auth
                : this.config.authStatePath;
            if (authPath && existsSync(authPath)) {
                contextOptions.storageState = authPath;
                console.log(`🔐 Using suite auth state: ${authPath}`);
            }
        }

        const context = await this.browser!.newContext(contextOptions);
        const page = await context.newPage();

        console.log(`  ▶ ${test.name}`);

        try {
            // Run beforeEach if defined
            if (suite.beforeEach) {
                for (const step of suite.beforeEach) {
                    await this.executeStep(page, step, screenshotDir, test.id);
                }
            }

            // Run test steps
            for (let i = 0; i < test.steps.length; i++) {
                const step = test.steps[i];
                const stepStart = Date.now();

                try {
                    await this.executeStep(page, step, screenshotDir, test.id, i);

                    // Take screenshot after each step if enabled
                    let screenshotPath: string | undefined;
                    if (this.config.screenshots === 'on' || suite.config?.screenshots) {
                        screenshotPath = join(screenshotDir, `${test.id}-step-${i}.png`);
                        await page.screenshot({ path: screenshotPath });
                    }

                    stepResults.push({
                        step,
                        status: 'passed',
                        duration: Date.now() - stepStart,
                        screenshot: screenshotPath,
                    });
                } catch (error) {
                    const err = error as Error;
                    stepResults.push({
                        step,
                        status: 'failed',
                        duration: Date.now() - stepStart,
                        error: err.message,
                    });
                    testStatus = 'failed';
                    errorMessage = err.message;
                    break;
                }
            }

            // Run assertions if test passed so far
            if (testStatus === 'passed' && test.expect) {
                for (const assertion of test.expect) {
                    try {
                        await this.checkAssertion(page, assertion);
                    } catch (error) {
                        const err = error as Error;
                        testStatus = 'failed';
                        errorMessage = `Assertion failed: ${err.message}`;
                        break;
                    }
                }
            }

            // Run afterEach if defined
            if (suite.afterEach) {
                for (const step of suite.afterEach) {
                    await this.executeStep(page, step, screenshotDir, test.id).catch(() => { });
                }
            }

            // Run cleanup steps
            if (test.cleanup) {
                for (const step of test.cleanup) {
                    await this.executeStep(page, step, screenshotDir, test.id).catch(() => { });
                }
            }
        } catch (error) {
            const err = error as Error;
            testStatus = 'failed';
            errorMessage = err.message;
        }

        // Capture video path before closing
        const video = page.video();
        if (video) {
            videoPath = await video.path();
        }

        // Always capture final screenshot for visual verification
        const finalScreenshotPath = join(screenshotDir, `${test.id}-final.png`);
        try {
            await page.screenshot({ path: finalScreenshotPath, fullPage: true });
        } catch {
            // Ignore screenshot errors on failed tests
        }

        await context.close();

        const status = testStatus === 'passed' ? '✅' : '❌';
        console.log(`  ${status} ${test.name} (${Date.now() - startTime}ms)`);

        return {
            id: test.id,
            name: test.name,
            status: testStatus,
            duration: Date.now() - startTime,
            steps: stepResults,
            video: videoPath,
            error: errorMessage,
        };
    }

    private async executeStep(
        page: Page,
        step: TestStep,
        screenshotDir: string,
        testId: string,
        stepIndex?: number
    ): Promise<void> {
        const timeout = 30000;

        // Navigation
        if (step.goto) {
            await page.goto(step.goto, { waitUntil: 'networkidle' });
            return;
        }

        // Click
        if (step.click) {
            await page.locator(step.click).click({ timeout });
            return;
        }

        // Fill
        if (step.fill) {
            if (typeof step.fill === 'object') {
                await page.locator(step.fill.selector).fill(step.fill.value, { timeout });
            }
            return;
        }

        // Type
        if (step.type) {
            await page.locator(step.type.selector).type(step.type.text, { timeout });
            return;
        }

        // Select
        if (step.select) {
            await page.locator(step.select.selector).selectOption(step.select.value, { timeout });
            return;
        }

        // Check/Uncheck
        if (step.check) {
            await page.locator(step.check).check({ timeout });
            return;
        }
        if (step.uncheck) {
            await page.locator(step.uncheck).uncheck({ timeout });
            return;
        }

        // Hover
        if (step.hover) {
            await page.locator(step.hover).hover({ timeout });
            return;
        }

        // Waits
        if (step.wait) {
            if (typeof step.wait === 'number') {
                await page.waitForTimeout(step.wait);
            } else {
                await page.locator(step.wait).waitFor({ state: 'visible', timeout });
            }
            return;
        }

        if (step.waitForSelector) {
            await page.locator(step.waitForSelector).waitFor({ state: 'visible', timeout });
            return;
        }

        if (step.waitForUrl) {
            await page.waitForURL(step.waitForUrl, { timeout });
            return;
        }

        // Screenshot
        if (step.screenshot) {
            const name = typeof step.screenshot === 'string' ? step.screenshot : `${testId}-${stepIndex}`;
            await page.screenshot({ path: join(screenshotDir, `${name}.png`) });
            return;
        }
    }

    private async checkAssertion(page: Page, assertion: TestAssertion): Promise<void> {
        const timeout = 5000;

        if (assertion.visible) {
            await page.locator(assertion.visible).waitFor({ state: 'visible', timeout });
            return;
        }

        if (assertion.hidden) {
            await page.locator(assertion.hidden).waitFor({ state: 'hidden', timeout });
            return;
        }

        if (assertion.text) {
            const locator = page.locator(assertion.text.selector);
            const text = await locator.textContent({ timeout });
            if (!text?.includes(assertion.text.value)) {
                throw new Error(`Expected text "${assertion.text.value}" not found in "${text}"`);
            }
            return;
        }

        if (assertion.url) {
            const currentUrl = page.url();
            if (currentUrl !== assertion.url) {
                throw new Error(`Expected URL "${assertion.url}", got "${currentUrl}"`);
            }
            return;
        }

        if (assertion.url_contains) {
            const currentUrl = page.url();
            if (!currentUrl.includes(assertion.url_contains)) {
                throw new Error(`Expected URL to contain "${assertion.url_contains}", got "${currentUrl}"`);
            }
            return;
        }

        if (assertion.toast) {
            const toast = page.locator('[role="alert"], [class*="toast"]');
            const text = await toast.textContent({ timeout });
            if (!text?.toLowerCase().includes(assertion.toast.toLowerCase())) {
                throw new Error(`Expected toast "${assertion.toast}" not found`);
            }
            return;
        }

        if (assertion.count) {
            const count = await page.locator(assertion.count.selector).count();
            if (count !== assertion.count.value) {
                throw new Error(`Expected ${assertion.count.value} elements, found ${count}`);
            }
            return;
        }

        if (assertion.value) {
            const value = await page.locator(assertion.value.selector).inputValue({ timeout });
            if (value !== assertion.value.value) {
                throw new Error(`Expected value "${assertion.value.value}", got "${value}"`);
            }
        }
    }
}
