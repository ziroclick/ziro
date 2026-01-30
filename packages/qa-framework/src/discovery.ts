/**
 * Page Discovery
 * Automatically scans pages and generates UI inventory
 * Can also generate suggested tests from discovered patterns
 */
import { chromium, Browser, Page } from '@playwright/test';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import type { QAFrameworkConfig } from './types.js';

// ============================================================
// DISCOVERY TYPES
// ============================================================

export interface DiscoveredElement {
    tag: string;
    text: string;
    selector: string;
    type?: string;
    name?: string;
    id?: string;
    role?: string;
    placeholder?: string;
}

export interface DiscoveredForm {
    action?: string;
    method?: string;
    fields: {
        type: string;
        name?: string;
        placeholder?: string;
        label?: string;
        selector: string;
    }[];
    submitButton?: string;
}

export interface DiscoveredPage {
    url: string;
    title: string;
    buttons: DiscoveredElement[];
    inputs: DiscoveredElement[];
    links: DiscoveredElement[];
    headings: DiscoveredElement[];
    forms: DiscoveredForm[];
    tables: {
        headers: string[];
        rowCount: number;
    }[];
    patterns: string[]; // Detected patterns: 'crud', 'auth', 'navigation', etc.
}

export interface DiscoveryResult {
    baseUrl: string;
    pages: DiscoveredPage[];
    suggestedTests: SuggestedTest[];
    timestamp: string;
}

export interface SuggestedTest {
    id: string;
    name: string;
    type: 'crud' | 'auth' | 'navigation' | 'form';
    steps: { action: string; target?: string }[];
}

// ============================================================
// PAGE DISCOVERY CLASS
// ============================================================

export class PageDiscovery {
    private browser: Browser | null = null;
    private config: QAFrameworkConfig;
    private visitedUrls = new Set<string>();
    private discoveredPages: DiscoveredPage[] = [];

    constructor(config: QAFrameworkConfig) {
        this.config = config;
    }

    async init(): Promise<void> {
        this.browser = await chromium.launch({ headless: true });
    }

    async cleanup(): Promise<void> {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
        }
    }

    /**
     * Discover pages starting from a URL
     */
    async discover(startUrl: string, maxDepth = 2): Promise<DiscoveryResult> {
        if (!this.browser) await this.init();

        console.log(`🔍 Starting discovery from ${startUrl}`);

        await this.crawlPage(startUrl, 0, maxDepth);

        const suggestedTests = this.generateSuggestedTests();

        const result: DiscoveryResult = {
            baseUrl: startUrl,
            pages: this.discoveredPages,
            suggestedTests,
            timestamp: new Date().toISOString(),
        };

        // Save results
        this.saveResults(result);

        return result;
    }

    private async crawlPage(url: string, depth: number, maxDepth: number): Promise<void> {
        if (depth > maxDepth) return;
        if (this.visitedUrls.has(url)) return;

        this.visitedUrls.add(url);
        console.log(`  📄 Discovering: ${url} (depth ${depth})`);

        const context = await this.browser!.newContext({
            storageState: this.config.authStatePath && existsSync(this.config.authStatePath)
                ? this.config.authStatePath
                : undefined,
        });
        const page = await context.newPage();

        try {
            await page.goto(url, { waitUntil: 'networkidle', timeout: 15000 });

            const discoveredPage = await this.analyzePage(page, url);
            this.discoveredPages.push(discoveredPage);

            // Find links to crawl
            if (depth < maxDepth) {
                const links = await this.extractInternalLinks(page, url);
                for (const link of links.slice(0, 10)) { // Limit to 10 links per page
                    await this.crawlPage(link, depth + 1, maxDepth);
                }
            }
        } catch (error) {
            console.log(`  ⚠️ Failed to analyze ${url}: ${(error as Error).message}`);
        }

        await context.close();
    }

    private async extractInternalLinks(page: Page, baseUrl: string): Promise<string[]> {
        const links: string[] = [];
        const baseUrlObj = new URL(baseUrl);

        const anchors = page.locator('a[href]');
        const count = await anchors.count();

        for (let i = 0; i < Math.min(count, 20); i++) {
            try {
                const href = await anchors.nth(i).getAttribute('href');
                if (!href) continue;

                // Convert relative URLs to absolute
                let fullUrl: string;
                if (href.startsWith('http')) {
                    fullUrl = href;
                } else if (href.startsWith('/')) {
                    fullUrl = `${baseUrlObj.origin}${href}`;
                } else {
                    continue;
                }

                // Only include same-origin links
                const linkUrl = new URL(fullUrl);
                if (linkUrl.origin === baseUrlObj.origin && !this.visitedUrls.has(fullUrl)) {
                    links.push(fullUrl);
                }
            } catch {
                // Skip invalid URLs
            }
        }

        return [...new Set(links)]; // Remove duplicates
    }

    private async analyzePage(page: Page, url: string): Promise<DiscoveredPage> {
        const title = await page.title();

        // Discover buttons
        const buttons = await this.discoverElements(page, 'button, [role="button"], input[type="submit"]');

        // Discover inputs
        const inputs = await this.discoverElements(page, 'input:not([type="hidden"]):not([type="submit"]), textarea, select');

        // Discover links
        const links = await this.discoverElements(page, 'a[href]');

        // Discover headings
        const headings = await this.discoverElements(page, 'h1, h2, h3');

        // Discover forms
        const forms = await this.discoverForms(page);

        // Discover tables
        const tables = await this.discoverTables(page);

        // Detect patterns
        const patterns = this.detectPatterns(url, buttons, inputs, forms, tables);

        return {
            url,
            title,
            buttons,
            inputs,
            links,
            headings,
            forms,
            tables,
            patterns,
        };
    }

    private async discoverElements(page: Page, selector: string): Promise<DiscoveredElement[]> {
        const elements: DiscoveredElement[] = [];

        const locators = page.locator(selector);
        const count = await locators.count();

        for (let i = 0; i < Math.min(count, 20); i++) { // Limit to 20 elements
            const el = locators.nth(i);

            try {
                const isVisible = await el.isVisible();
                if (!isVisible) continue;

                const tag = await el.evaluate((e) => e.tagName.toLowerCase());
                const text = await el.textContent() || '';
                const type = await el.getAttribute('type') || undefined;
                const name = await el.getAttribute('name') || undefined;
                const id = await el.getAttribute('id') || undefined;
                const role = await el.getAttribute('role') || undefined;
                const placeholder = await el.getAttribute('placeholder') || undefined;

                // Generate best selector
                let bestSelector = '';
                if (id) bestSelector = `#${id}`;
                else if (name) bestSelector = `[name="${name}"]`;
                else if (placeholder) bestSelector = `[placeholder="${placeholder}"]`;
                else if (text.trim()) bestSelector = `${tag}:has-text("${text.trim().substring(0, 30)}")`;
                else bestSelector = `${tag}:nth(${i})`;

                elements.push({
                    tag,
                    text: text.trim().substring(0, 50),
                    selector: bestSelector,
                    type,
                    name,
                    id,
                    role,
                });
            } catch {
                // Skip elements that can't be analyzed
            }
        }

        return elements;
    }

    private async discoverForms(page: Page): Promise<DiscoveredForm[]> {
        const forms: DiscoveredForm[] = [];

        const formLocators = page.locator('form');
        const count = await formLocators.count();

        for (let i = 0; i < Math.min(count, 5); i++) {
            const form = formLocators.nth(i);

            try {
                const action = await form.getAttribute('action') || undefined;
                const method = await form.getAttribute('method') || undefined;

                // Get form fields
                const fields: DiscoveredForm['fields'] = [];
                const fieldLocators = form.locator('input:not([type="hidden"]), textarea, select');
                const fieldCount = await fieldLocators.count();

                for (let j = 0; j < Math.min(fieldCount, 10); j++) {
                    const field = fieldLocators.nth(j);
                    const type = await field.getAttribute('type') || 'text';
                    const name = await field.getAttribute('name') || undefined;
                    const placeholder = await field.getAttribute('placeholder') || undefined;
                    const id = await field.getAttribute('id');

                    // Try to find associated label
                    let label: string | undefined;
                    if (id) {
                        const labelEl = page.locator(`label[for="${id}"]`);
                        if (await labelEl.count() > 0) {
                            label = await labelEl.textContent() || undefined;
                        }
                    }

                    fields.push({
                        type,
                        name,
                        placeholder,
                        label: label?.trim(),
                        selector: name ? `[name="${name}"]` : placeholder ? `[placeholder="${placeholder}"]` : `input:nth(${j})`,
                    });
                }

                // Find submit button
                const submitBtn = form.locator('button[type="submit"], input[type="submit"], button:has-text("Submit"), button:has-text("Save")');
                const submitText = await submitBtn.first().textContent().catch(() => undefined);

                forms.push({
                    action,
                    method,
                    fields,
                    submitButton: submitText?.trim(),
                });
            } catch {
                // Skip forms that can't be analyzed
            }
        }

        return forms;
    }

    private async discoverTables(page: Page): Promise<{ headers: string[]; rowCount: number }[]> {
        const tables: { headers: string[]; rowCount: number }[] = [];

        const tableLocators = page.locator('table');
        const count = await tableLocators.count();

        for (let i = 0; i < Math.min(count, 3); i++) {
            const table = tableLocators.nth(i);

            try {
                const headerCells = table.locator('th');
                const headerCount = await headerCells.count();
                const headers: string[] = [];

                for (let j = 0; j < headerCount; j++) {
                    const text = await headerCells.nth(j).textContent();
                    if (text) headers.push(text.trim());
                }

                const rows = table.locator('tbody tr');
                const rowCount = await rows.count();

                tables.push({ headers, rowCount });
            } catch {
                // Skip tables that can't be analyzed
            }
        }

        return tables;
    }

    private detectPatterns(
        url: string,
        buttons: DiscoveredElement[],
        inputs: DiscoveredElement[],
        forms: DiscoveredForm[],
        tables: { headers: string[]; rowCount: number }[]
    ): string[] {
        const patterns: string[] = [];

        // Detect login/auth pattern
        const hasPasswordField = inputs.some((i) => i.type === 'password');
        const hasEmailField = inputs.some((i) => i.type === 'email' || i.name?.includes('email'));
        if (hasPasswordField || url.includes('login') || url.includes('auth')) {
            patterns.push('auth');
        }

        // Detect CRUD pattern
        const hasTable = tables.length > 0;
        const hasNewButton = buttons.some((b) =>
            b.text.toLowerCase().includes('new') ||
            b.text.toLowerCase().includes('add') ||
            b.text.toLowerCase().includes('create')
        );
        if (hasTable && hasNewButton) {
            patterns.push('crud');
        }

        // Detect form pattern
        if (forms.length > 0 && forms.some((f) => f.fields.length > 2)) {
            patterns.push('form');
        }

        // Detect settings pattern
        if (url.includes('settings') || url.includes('config')) {
            patterns.push('settings');
        }

        // Detect navigation pattern
        const hasMultipleLinks = inputs.length < 3 && buttons.length < 5;
        if (hasMultipleLinks && !patterns.includes('auth')) {
            patterns.push('navigation');
        }

        return patterns;
    }

    private generateSuggestedTests(): SuggestedTest[] {
        const tests: SuggestedTest[] = [];

        for (const page of this.discoveredPages) {
            // Auth tests
            if (page.patterns.includes('auth')) {
                tests.push({
                    id: `auth_${this.slugify(page.url)}`,
                    name: `Login flow at ${page.url}`,
                    type: 'auth',
                    steps: [
                        { action: 'goto', target: page.url },
                        ...page.forms[0]?.fields.slice(0, 2).map((f) => ({
                            action: 'fill',
                            target: f.selector,
                        })) || [],
                        { action: 'click', target: page.forms[0]?.submitButton || 'Submit' },
                    ],
                });
            }

            // CRUD tests
            if (page.patterns.includes('crud')) {
                tests.push({
                    id: `crud_list_${this.slugify(page.url)}`,
                    name: `List items at ${page.url}`,
                    type: 'crud',
                    steps: [
                        { action: 'goto', target: page.url },
                        { action: 'expect_visible', target: 'table' },
                    ],
                });

                const newBtn = page.buttons.find((b) =>
                    b.text.toLowerCase().includes('new') || b.text.toLowerCase().includes('add')
                );
                if (newBtn) {
                    tests.push({
                        id: `crud_create_${this.slugify(page.url)}`,
                        name: `Create item from ${page.url}`,
                        type: 'crud',
                        steps: [
                            { action: 'goto', target: page.url },
                            { action: 'click', target: newBtn.selector },
                            { action: 'expect_url', target: '/new' },
                        ],
                    });
                }
            }

            // Form tests
            if (page.patterns.includes('form') && page.forms.length > 0) {
                tests.push({
                    id: `form_${this.slugify(page.url)}`,
                    name: `Submit form at ${page.url}`,
                    type: 'form',
                    steps: [
                        { action: 'goto', target: page.url },
                        ...page.forms[0].fields.map((f) => ({
                            action: 'fill',
                            target: f.selector,
                        })),
                        { action: 'click', target: page.forms[0].submitButton || 'Submit' },
                    ],
                });
            }

            // Navigation tests
            if (page.patterns.includes('navigation')) {
                page.links.slice(0, 5).forEach((link, i) => {
                    if (link.text && !link.text.includes('http')) {
                        tests.push({
                            id: `nav_${this.slugify(page.url)}_${i}`,
                            name: `Navigate to ${link.text} from ${page.url}`,
                            type: 'navigation',
                            steps: [
                                { action: 'goto', target: page.url },
                                { action: 'click', target: link.selector },
                            ],
                        });
                    }
                });
            }
        }

        return tests;
    }

    private saveResults(result: DiscoveryResult): void {
        const outputDir = join(this.config.outputDir, 'discovery');
        if (!existsSync(outputDir)) {
            mkdirSync(outputDir, { recursive: true });
        }

        // Save JSON
        const jsonPath = join(outputDir, 'discovery-result.json');
        writeFileSync(jsonPath, JSON.stringify(result, null, 2), 'utf-8');
        console.log(`📊 Discovery JSON: ${jsonPath}`);

        // Generate YAML tests
        const yamlPath = join(outputDir, 'suggested-tests.yaml');
        writeFileSync(yamlPath, this.generateYAML(result), 'utf-8');
        console.log(`📝 Suggested Tests YAML: ${yamlPath}`);

        // Generate UI inventory
        const inventoryPath = join(outputDir, 'ui-inventory.md');
        writeFileSync(inventoryPath, this.generateInventoryMarkdown(result), 'utf-8');
        console.log(`📋 UI Inventory: ${inventoryPath}`);
    }

    private generateYAML(result: DiscoveryResult): string {
        let yaml = `# Auto-generated test suite from discovery\n`;
        yaml += `# Generated: ${result.timestamp}\n`;
        yaml += `# Base URL: ${result.baseUrl}\n\n`;
        yaml += `suite: "Discovered Tests"\n`;
        yaml += `description: "Auto-generated from page discovery"\n\n`;
        yaml += `config:\n  baseUrl: ${result.baseUrl}\n  auth: true\n\n`;
        yaml += `tests:\n`;

        for (const test of result.suggestedTests.slice(0, 20)) {
            yaml += `  - id: ${test.id}\n`;
            yaml += `    name: "${test.name}"\n`;
            yaml += `    steps:\n`;
            for (const step of test.steps) {
                if (step.action === 'goto') {
                    yaml += `      - goto: ${step.target}\n`;
                } else if (step.action === 'click') {
                    yaml += `      - click: '${step.target}'\n`;
                } else if (step.action === 'fill') {
                    yaml += `      - fill:\n          selector: '${step.target}'\n          value: "test_value"\n`;
                } else if (step.action === 'expect_visible') {
                    yaml += `    expect:\n      - visible: '${step.target}'\n`;
                } else if (step.action === 'expect_url') {
                    yaml += `    expect:\n      - url_contains: '${step.target}'\n`;
                }
            }
            yaml += `\n`;
        }

        return yaml;
    }

    private generateInventoryMarkdown(result: DiscoveryResult): string {
        const lines: string[] = [];

        lines.push('# 📋 UI Inventory');
        lines.push('');
        lines.push(`> Discovered: ${result.timestamp}`);
        lines.push(`> Base URL: ${result.baseUrl}`);
        lines.push(`> Pages scanned: ${result.pages.length}`);
        lines.push('');
        lines.push('---');
        lines.push('');

        for (const page of result.pages) {
            lines.push(`## ${page.title || page.url}`);
            lines.push(`**URL:** \`${page.url}\``);
            lines.push(`**Patterns detected:** ${page.patterns.join(', ') || 'none'}`);
            lines.push('');

            if (page.buttons.length > 0) {
                lines.push('### Buttons');
                page.buttons.slice(0, 10).forEach((b) => {
                    lines.push(`- \`${b.text || b.selector}\``);
                });
                lines.push('');
            }

            if (page.inputs.length > 0) {
                lines.push('### Inputs');
                page.inputs.slice(0, 10).forEach((i) => {
                    lines.push(`- \`${i.name || i.placeholder || i.selector}\` (${i.type})`);
                });
                lines.push('');
            }

            if (page.forms.length > 0) {
                lines.push('### Forms');
                page.forms.forEach((f, idx) => {
                    lines.push(`- Form ${idx + 1}: ${f.fields.length} fields, submit: "${f.submitButton}"`);
                });
                lines.push('');
            }

            if (page.tables.length > 0) {
                lines.push('### Tables');
                page.tables.forEach((t, idx) => {
                    lines.push(`- Table ${idx + 1}: ${t.rowCount} rows, headers: ${t.headers.join(', ')}`);
                });
                lines.push('');
            }

            lines.push('---');
            lines.push('');
        }

        return lines.join('\n');
    }

    private slugify(text: string): string {
        return text
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/(^_|_$)/g, '')
            .substring(0, 30);
    }
}
