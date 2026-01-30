#!/usr/bin/env node
/**
 * QA Framework CLI V3
 * Command-line interface for running tests and generating reports
 */
import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { existsSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'fs';
import { chromium } from '@playwright/test';
import { join } from 'path';
import { parseAllSuites, parseTestSuite, interpolateVariables } from '../parser.js';
import { TestExecutor } from '../executor.js';
import { Reporter } from '../reporter.js';
import { LLMReporter } from '../llm-reporter.js';
import { PageDiscovery } from '../discovery.js';
import { AtomicReporter } from '../atomic-reporter.js';
import { CodeMapper } from '../code-mapper.js';
import { MockDetector } from '../mock-detector.js';
import { DEFAULT_CONFIG, type QAFrameworkConfig } from '../types.js';

const program = new Command();

program
    .name('qa')
    .description('Parametric E2E Testing Framework with auto-documentation')
    .version('1.0.0');

// ============================================================
// RUN COMMAND
// ============================================================
program
    .command('run [suite]')
    .description('Run test suites')
    .option('-c, --config <path>', 'Config file path', 'qa.config.json')
    .option('-p, --pattern <pattern>', 'Filter suites by pattern')
    .option('--headed', 'Run in headed mode (visible browser)')
    .option('--no-video', 'Disable video recording')
    .option('--no-screenshots', 'Disable screenshots')
    .option('-r, --retries <number>', 'Number of retries', '1')
    .option('--llm-output', 'Generate LLM-friendly JSON report')
    .option('--atomic', 'Generate atomic reports (1 JSON per failure)')
    .option('--hygiene', 'Auto-clean old reports')
    .option('--no-auth', 'Skip global authentication before tests')
    .option('--auth-email <email>', 'Email for global auth', 'admin@ziro.local')
    .option('--auth-password <password>', 'Password for global auth', 'admin123')
    .action(async (suite: string | undefined, options: Record<string, string | boolean>) => {
        const config = loadConfig(options.config as string);
        const projectRoot = process.cwd();

        if (options.headed) config.headless = false;
        if (options.noVideo) config.video = 'off';
        if (options.noScreenshots) config.screenshots = 'off';
        if (options.retries) config.retries = parseInt(options.retries as string);


        console.log(chalk.bold.cyan('\n🧪 QA Framework - Test Runner\n'));

        const spinner = ora('Loading test suites...').start();

        try {
            let suites;

            if (suite) {
                // Run specific suite
                const suitePath = suite.endsWith('.yaml') || suite.endsWith('.yml')
                    ? suite
                    : join(config.suitesDir, `${suite}.yaml`);

                if (!existsSync(suitePath)) {
                    spinner.fail(`Suite not found: ${suitePath}`);
                    process.exit(1);
                }

                suites = [parseTestSuite(suitePath)];
            } else {
                // Run all suites
                suites = await parseAllSuites(config.suitesDir);
            }

            if (options.pattern) {
                const pattern = new RegExp(options.pattern as string, 'i');
                suites = suites.filter((s) => pattern.test(s.suite));
            }

            if (suites.length === 0) {
                spinner.warn('No test suites found');
                process.exit(0);
            }

            spinner.succeed(`Found ${suites.length} test suite(s)`);

            // Global auth - login once before all suites
            let globalAuthPath: string | undefined;
            if (options.auth !== false) {
                spinner.start('🔐 Setting up global authentication...');
                try {
                    globalAuthPath = await performGlobalAuth(
                        config,
                        options.authEmail as string || 'admin@ziro.local',
                        options.authPassword as string || 'admin123'
                    );
                    spinner.succeed(`🔐 Global auth saved to ${globalAuthPath}`);
                } catch (authError) {
                    spinner.warn(`⚠️  Global auth failed: ${(authError as Error).message}. Tests will authenticate individually.`);
                }
            }

            // Initialize executor
            const executor = new TestExecutor(config);
            await executor.init();

            const results = [];

            for (const rawSuite of suites) {
                const suite = interpolateVariables(rawSuite);
                // Inject global auth state into suite config if available
                if (globalAuthPath && existsSync(globalAuthPath)) {
                    suite.config = suite.config || {};
                    suite.config.auth = globalAuthPath;
                }
                const result = await executor.runSuite(suite);
                results.push(result);
            }

            await executor.cleanup();

            // Generate reports
            const reporter = new Reporter(config);
            for (const result of results) {
                reporter.generateSuiteReport(result);
            }
            reporter.generateIndexReport(results);

            // Generate LLM report if requested or if tests failed
            const totalFailed = results.reduce((acc, r) => acc + r.failed, 0);
            if (options.llmOutput || totalFailed > 0) {
                const llmReporter = new LLMReporter(config);
                llmReporter.generateLLMReport(results, 'ZIRO');
            }

            // Generate Atomic report (V3)
            if (options.atomic || totalFailed > 0) {
                const atomicReporter = new AtomicReporter(config, projectRoot);
                await atomicReporter.init();

                // Process each test result atomically
                for (const suiteResult of results) {
                    for (const test of suiteResult.tests) {
                        const issue = atomicReporter.processTest(test, suiteResult.suite);
                        if (issue) {
                            atomicReporter.streamIssue(issue);
                        }
                    }
                }

                atomicReporter.generateReport(results);
            }

            // Summary
            const totalPassed = results.reduce((acc, r) => acc + r.passed, 0);

            console.log('\n' + chalk.bold('═'.repeat(50)));
            console.log(chalk.bold('  📊 Summary'));
            console.log(chalk.bold('═'.repeat(50)));
            console.log(`  ${chalk.green('✅ Passed:')} ${totalPassed}`);
            console.log(`  ${chalk.red('❌ Failed:')} ${totalFailed}`);
            console.log(chalk.bold('═'.repeat(50)) + '\n');

            if (totalFailed > 0) {
                console.log(chalk.yellow(`📂 Reports: ${join(config.outputDir, 'reports')}`));
                console.log(chalk.yellow(`📹 Videos: ${join(config.outputDir, 'recordings')}\n`));
                process.exit(1);
            }

            console.log(chalk.green(`📂 Reports: ${join(config.outputDir, 'reports')}`));
            console.log(chalk.green(`📹 Videos: ${join(config.outputDir, 'recordings')}\n`));

        } catch (error) {
            spinner.fail('Failed to run tests');
            console.error(error);
            process.exit(1);
        }
    });

// ============================================================
// INIT COMMAND
// ============================================================
program
    .command('init')
    .description('Initialize QA framework in current project')
    .action(() => {
        console.log(chalk.bold.cyan('\n🚀 Initializing QA Framework\n'));

        const dirs = ['qa-suites', 'qa-results'];
        for (const dir of dirs) {
            if (!existsSync(dir)) {
                mkdirSync(dir, { recursive: true });
                console.log(chalk.green(`  ✅ Created ${dir}/`));
            } else {
                console.log(chalk.yellow(`  ⏭️  ${dir}/ already exists`));
            }
        }

        // Create config file
        const configPath = 'qa.config.json';
        if (!existsSync(configPath)) {
            writeFileSync(configPath, JSON.stringify(DEFAULT_CONFIG, null, 2));
            console.log(chalk.green(`  ✅ Created ${configPath}`));
        }

        // Create example suite
        const examplePath = 'qa-suites/example.yaml';
        if (!existsSync(examplePath)) {
            const exampleContent = `# Example Test Suite
suite: Example Tests
description: Basic example to get started

config:
  baseUrl: http://localhost:3000
  auth: false

tests:
  - id: homepage_loads
    name: "Homepage should load"
    steps:
      - goto: /
      - wait: body
    expect:
      - visible: body

  - id: navigation_works
    name: "Navigation should work"
    steps:
      - goto: /
      - click: 'a[href="/about"]'
    expect:
      - url_contains: /about
`;
            writeFileSync(examplePath, exampleContent);
            console.log(chalk.green(`  ✅ Created ${examplePath}`));
        }

        console.log(chalk.bold.green('\n✨ QA Framework initialized!\n'));
        console.log('Next steps:');
        console.log('  1. Edit qa-suites/example.yaml');
        console.log('  2. Run: npx qa run\n');
    });

// ============================================================
// REPORT COMMAND
// ============================================================
program
    .command('report')
    .description('Open the latest test report')
    .option('-c, --config <path>', 'Config file path', 'qa.config.json')
    .action((options: Record<string, string>) => {
        const config = loadConfig(options.config);
        const reportPath = join(config.outputDir, 'reports', 'index.md');

        if (!existsSync(reportPath)) {
            console.log(chalk.yellow('\n⚠️  No reports found. Run tests first with: qa run\n'));
            process.exit(0);
        }

        console.log(chalk.green(`\n📄 Report available at: ${reportPath}\n`));
    });

// ============================================================
// LIST COMMAND
// ============================================================
program
    .command('list')
    .description('List available test suites')
    .option('-c, --config <path>', 'Config file path', 'qa.config.json')
    .action(async (options: Record<string, string>) => {
        const config = loadConfig(options.config);

        console.log(chalk.bold.cyan('\n📋 Available Test Suites\n'));

        const suites = await parseAllSuites(config.suitesDir);

        if (suites.length === 0) {
            console.log(chalk.yellow('  No suites found. Run: qa init\n'));
            return;
        }

        for (const suite of suites) {
            console.log(chalk.bold(`  📦 ${suite.suite}`));
            console.log(chalk.gray(`     ${suite.tests.length} tests`));
            if (suite.description) {
                console.log(chalk.gray(`     ${suite.description}`));
            }
            console.log('');
        }
    });

// ============================================================
// DISCOVER COMMAND
// ============================================================
program
    .command('discover <url>')
    .description('Discover UI elements and generate suggested tests')
    .option('-c, --config <path>', 'Config file path', 'qa.config.json')
    .option('-d, --depth <number>', 'Max crawl depth', '2')
    .action(async (url: string, options: Record<string, string>) => {
        const config = loadConfig(options.config);

        console.log(chalk.bold.cyan('\n🔍 QA Framework - UI Discovery\n'));

        const spinner = ora('Initializing discovery...').start();

        try {
            const discovery = new PageDiscovery(config);
            await discovery.init();

            spinner.text = 'Discovering pages...';

            const depth = parseInt(options.depth) || 2;
            const result = await discovery.discover(url, depth);

            await discovery.cleanup();

            spinner.succeed(`Discovery complete!`);

            console.log('\n' + chalk.bold('═'.repeat(50)));
            console.log(chalk.bold('  📊 Discovery Summary'));
            console.log(chalk.bold('═'.repeat(50)));
            console.log(`  ${chalk.blue('📄 Pages found:')} ${result.pages.length}`);
            console.log(`  ${chalk.blue('🧪 Tests suggested:')} ${result.suggestedTests.length}`);
            console.log(chalk.bold('═'.repeat(50)) + '\n');

            console.log(chalk.green(`📊 Results: ${join(config.outputDir, 'discovery')}`));
            console.log(chalk.green(`📝 Suggested tests: ${join(config.outputDir, 'discovery', 'suggested-tests.yaml')}\n`));

        } catch (error) {
            spinner.fail('Discovery failed');
            console.error(error);
            process.exit(1);
        }
    });

// ============================================================
// SCAN COMMAND (V3)
// ============================================================
program
    .command('scan')
    .description('Scan codebase for selectors, mocks, and generate code map')
    .option('-c, --config <path>', 'Config file path', 'qa.config.json')
    .option('--mocks', 'Scan for mock data only')
    .option('--selectors', 'Scan for selectors only')
    .action(async (options: Record<string, string | boolean>) => {
        const config = loadConfig(options.config as string);
        const projectRoot = process.cwd();

        console.log(chalk.bold.cyan('\n🔬 QA Framework - Code Scanner V3\n'));

        const spinner = ora('Scanning codebase...').start();

        try {
            // Code mapping
            if (!options.mocks) {
                spinner.text = 'Mapping selectors to source files...';
                const codeMapper = new CodeMapper(projectRoot);
                const codeResult = await codeMapper.scan(['apps', 'src', 'packages']);

                console.log(chalk.green(`  ✅ Scanned ${codeResult.scannedFiles} files`));
                console.log(chalk.green(`  ✅ Found ${codeResult.components.length} components`));
                console.log(chalk.green(`  ✅ Mapped ${codeResult.selectorMap.size} selectors`));
            }

            // Mock detection
            if (!options.selectors) {
                spinner.text = 'Detecting mocks and fake data...';
                const mockDetector = new MockDetector(projectRoot);
                const mockResult = await mockDetector.scan(['apps', 'src', 'packages']);

                console.log(chalk.yellow(`  🎭 Found ${mockResult.totalMocks} potential mocks`));

                const highSeverity = mockResult.detections.filter(d => d.severity === 'high');
                if (highSeverity.length > 0) {
                    console.log(chalk.red(`  ⚠️  ${highSeverity.length} high-severity mocks!`));
                    highSeverity.slice(0, 5).forEach(m => {
                        console.log(chalk.gray(`     ${m.relativePath}:${m.line} - ${m.indicator}`));
                    });
                }

                // Save mock report
                const reportsDir = join(config.outputDir, 'scan');
                if (!existsSync(reportsDir)) {
                    mkdirSync(reportsDir, { recursive: true });
                }
                writeFileSync(
                    join(reportsDir, 'mocks.json'),
                    JSON.stringify(mockResult, null, 2),
                    'utf-8'
                );
            }

            spinner.succeed('Scan complete!');

            console.log(chalk.green(`\n📊 Results: ${join(config.outputDir, 'scan')}\n`));

        } catch (error) {
            spinner.fail('Scan failed');
            console.error(error);
            process.exit(1);
        }
    });

// ============================================================
// HELPERS
// ============================================================
function loadConfig(configPath: string): QAFrameworkConfig {
    if (existsSync(configPath)) {
        const content = readFileSync(configPath, 'utf-8');
        return { ...DEFAULT_CONFIG, ...JSON.parse(content) };
    }
    return { ...DEFAULT_CONFIG };
}

/**
 * Perform global authentication before running tests
 * Uses direct API call + token injection (more reliable than UI login)
 */
async function performGlobalAuth(
    config: QAFrameworkConfig,
    email: string,
    password: string
): Promise<string> {
    // Step 1: Login via direct API call (bypasses UI)
    const apiUrl = 'http://localhost:8787/api/auth/login';

    const loginResponse = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });

    if (!loginResponse.ok) {
        const error = await loginResponse.text();
        throw new Error(`API login failed: ${loginResponse.status} - ${error}`);
    }

    const loginData = await loginResponse.json() as {
        success: boolean;
        data: { accessToken: string; refreshToken: string };
    };

    if (!loginData.success || !loginData.data?.accessToken) {
        throw new Error('API login returned invalid response');
    }

    const { accessToken, refreshToken } = loginData.data;

    // Step 2: Open browser and inject tokens into localStorage
    const browser = await chromium.launch({ headless: config.headless ?? true });
    const context = await browser.newContext({
        baseURL: config.baseUrl,
        viewport: { width: 1280, height: 720 },
    });

    // Add script to inject tokens before any page loads
    await context.addInitScript(`
        localStorage.setItem('accessToken', '${accessToken}');
        localStorage.setItem('refreshToken', '${refreshToken}');
    `);

    const page = await context.newPage();

    try {
        // Navigate to dashboard (tokens already injected via initScript)
        await page.goto('/');
        await page.waitForLoadState('networkidle');

        // Save auth state (includes localStorage with tokens)
        const authStatePath = join(config.outputDir, 'global-auth.json');
        if (!existsSync(config.outputDir)) {
            mkdirSync(config.outputDir, { recursive: true });
        }
        await context.storageState({ path: authStatePath });

        return authStatePath;
    } finally {
        await context.close();
        await browser.close();
    }
}

program.parse();
