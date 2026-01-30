/**
 * QA Framework Types
 * Defines the structure for test suites, steps, and results
 */

// ============================================================
// TEST SUITE DEFINITIONS
// ============================================================

export interface TestSuiteConfig {
    baseUrl?: string;
    auth?: boolean | string; // true = default auth, string = path to auth file
    timeout?: number;
    viewport?: { width: number; height: number };
    video?: boolean;
    screenshots?: boolean;
}

export interface TestStep {
    // Navigation
    goto?: string;

    // Actions
    click?: string;
    fill?: { selector: string; value: string } | string;
    type?: { selector: string; text: string };
    select?: { selector: string; value: string };
    check?: string;
    uncheck?: string;
    hover?: string;

    // Waits
    wait?: string | number;
    waitForSelector?: string;
    waitForUrl?: string;

    // Screenshots
    screenshot?: string | boolean;

    // Custom action
    action?: string;
    data?: Record<string, unknown>;
}

export interface TestAssertion {
    visible?: string;
    hidden?: string;
    text?: { selector: string; value: string };
    url?: string;
    url_contains?: string;
    toast?: string;
    count?: { selector: string; value: number };
    value?: { selector: string; value: string };
}

export interface TestCase {
    id: string;
    name: string;
    description?: string;
    tags?: string[];
    steps: TestStep[];
    expect?: TestAssertion[];
    cleanup?: TestStep[];
}

export interface TestSuite {
    suite: string;
    description?: string;
    config?: TestSuiteConfig;
    beforeAll?: TestStep[];
    beforeEach?: TestStep[];
    afterEach?: TestStep[];
    afterAll?: TestStep[];
    tests: TestCase[];
}

// ============================================================
// EXECUTION RESULTS
// ============================================================

export interface StepResult {
    step: TestStep;
    status: 'passed' | 'failed' | 'skipped';
    duration: number;
    error?: string;
    screenshot?: string;
}

export interface TestResult {
    id: string;
    name: string;
    status: 'passed' | 'failed' | 'skipped';
    duration: number;
    steps: StepResult[];
    video?: string;
    error?: string;
}

export interface SuiteResult {
    suite: string;
    status: 'passed' | 'failed';
    duration: number;
    tests: TestResult[];
    passed: number;
    failed: number;
    skipped: number;
    startedAt: string;
    finishedAt: string;
}

// ============================================================
// FRAMEWORK CONFIG
// ============================================================

export interface QAFrameworkConfig {
    suitesDir: string;
    outputDir: string;
    baseUrl: string;
    authStatePath?: string;
    parallel?: boolean;
    workers?: number;
    retries?: number;
    video?: 'on' | 'off' | 'retain-on-failure';
    screenshots?: 'on' | 'off' | 'only-on-failure';
    headless?: boolean;
    slowMo?: number;
    reporter?: 'markdown' | 'html' | 'json' | 'all';
}

export const DEFAULT_CONFIG: QAFrameworkConfig = {
    suitesDir: './qa-suites',
    outputDir: './qa-results',
    baseUrl: 'http://localhost:3000',
    parallel: false,
    workers: 1,
    retries: 1,
    video: 'on',
    screenshots: 'on',
    headless: true,
    reporter: 'markdown',
};
