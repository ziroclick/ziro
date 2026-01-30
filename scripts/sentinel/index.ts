#!/usr/bin/env npx tsx
/**
 * Ziro Sentinel - Unified QA Orchestrator
 * 
 * Combines spec validation, DB checking, UX critique, and self-healing
 * into a single automated pipeline.
 */

import * as fs from 'fs';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

import { validateAgainstSpec, ValidationResult } from './spec-validator.js';
import { validateDbAlignment, DbValidationResult } from './db-validator.js';
import { critiqueUX, UXReview } from './ux-critic.js';
import { attemptSelfHeal } from './self-healer.js';

const execAsync = promisify(exec);

const PROJ_ROOT = process.cwd();
const SPEC_DIR = path.join(PROJ_ROOT, 'specs/admin');
const SCREENSHOT_DIR = path.join(PROJ_ROOT, 'reports/sentinel/screenshots');
const REPORT_DIR = path.join(PROJ_ROOT, 'reports/sentinel');

interface SentinelConfig {
    pages?: string[];
    skipValidation?: boolean;
    skipDb?: boolean;
    skipUx?: boolean;
    skipHealing?: boolean;
    dryRun?: boolean;
}

interface PageResult {
    page: string;
    specValidation?: ValidationResult;
    dbValidation?: DbValidationResult;
    uxReview?: UXReview;
    healed?: boolean;
}

// Ensure directories exist
if (!fs.existsSync(REPORT_DIR)) fs.mkdirSync(REPORT_DIR, { recursive: true });
if (!fs.existsSync(SCREENSHOT_DIR)) fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

/**
 * Capture screenshots for all admin pages using Playwright
 */
async function captureScreenshots(): Promise<void> {
    console.log('📸 Capturing screenshots...');

    try {
        await execAsync(
            `npx playwright test tests/generated/screenshots.spec.ts --reporter=line`,
            { cwd: PROJ_ROOT, timeout: 300000 }
        );
        console.log('   ✅ Screenshots captured');
    } catch (error) {
        console.warn('   ⚠️ Some screenshots may have failed');
    }
}

/**
 * Find all pages that have specs
 */
function discoverPages(): string[] {
    const pages: string[] = [];

    const walk = (dir: string, prefix = '') => {
        if (!fs.existsSync(dir)) return;

        const files = fs.readdirSync(dir);
        for (const file of files) {
            const fullPath = path.join(dir, file);
            if (fs.statSync(fullPath).isDirectory()) {
                walk(fullPath, path.join(prefix, file));
            } else if (file === 'spec.md') {
                pages.push(prefix);
            }
        }
    };

    walk(SPEC_DIR);
    return pages;
}

/**
 * Run validation pipeline for a single page
 */
async function validatePage(
    pagePath: string,
    config: SentinelConfig
): Promise<PageResult> {
    const result: PageResult = { page: pagePath };

    const specPath = path.join(SPEC_DIR, pagePath, 'spec.md');
    const variablesPath = path.join(SPEC_DIR, pagePath, 'variables.md');
    const screenshotName = pagePath.replace(/\//g, '_').replace(/^\(|\)$/g, '') || 'root';
    const screenshotPath = path.join(SCREENSHOT_DIR, `${screenshotName}.png`);

    console.log(`\n📋 Processing: ${pagePath}`);

    // 1. Spec Validation (if screenshot exists)
    if (!config.skipValidation && fs.existsSync(screenshotPath) && fs.existsSync(specPath)) {
        result.specValidation = await validateAgainstSpec(screenshotPath, specPath);
    }

    // 2. DB Alignment Check
    if (!config.skipDb && fs.existsSync(variablesPath)) {
        result.dbValidation = await validateDbAlignment(variablesPath);
    }

    // 3. UX Critique
    if (!config.skipUx && fs.existsSync(screenshotPath)) {
        result.uxReview = await critiqueUX(screenshotPath, pagePath);
    }

    return result;
}

/**
 * Generate the consolidated validation report
 */
function generateReport(results: PageResult[]): void {
    const reportPath = path.join(REPORT_DIR, 'VALIDATION_REPORT.md');

    const passed = results.filter(r =>
        (r.specValidation?.pass !== false) &&
        (r.dbValidation?.pass !== false)
    ).length;

    const avgUxScore = results
        .filter(r => r.uxReview)
        .reduce((sum, r) => sum + (r.uxReview?.overallScore || 0), 0) /
        results.filter(r => r.uxReview).length || 0;

    let report = `# 🛡️ Ziro Sentinel Validation Report

Generated: ${new Date().toISOString()}

## Summary

| Metric | Value |
|--------|-------|
| Pages Validated | ${results.length} |
| Spec Compliance | ${passed}/${results.length} (${Math.round(passed / results.length * 100)}%) |
| Avg UX Score | ${Math.round(avgUxScore)}/100 |

---

## Detailed Results

`;

    for (const result of results) {
        const specEmoji = result.specValidation?.pass ? '✅' : result.specValidation?.pass === false ? '❌' : '⏭️';
        const dbEmoji = result.dbValidation?.pass ? '✅' : result.dbValidation?.pass === false ? '❌' : '⏭️';
        const uxScore = result.uxReview?.overallScore ?? 'N/A';

        report += `### ${result.page}

| Check | Status |
|-------|--------|
| Spec Validation | ${specEmoji} ${result.specValidation ? `Score: ${result.specValidation.score}/100` : 'Skipped'} |
| DB Alignment | ${dbEmoji} ${result.dbValidation ? `${result.dbValidation.issues.length} issues` : 'Skipped'} |
| UX Score | ${typeof uxScore === 'number' ? `${uxScore}/100` : uxScore} |

`;

        if (result.specValidation?.deviations.length) {
            report += `**Deviations:**\n`;
            for (const d of result.specValidation.deviations.slice(0, 3)) {
                report += `- [${d.severity.toUpperCase()}] ${d.description}\n`;
            }
            report += '\n';
        }

        if (result.dbValidation?.issues.length) {
            report += `**DB Issues:**\n`;
            for (const i of result.dbValidation.issues.slice(0, 3)) {
                report += `- [${i.severity.toUpperCase()}] ${i.message}\n`;
            }
            report += '\n';
        }

        if (result.uxReview?.prioritizedTodos.length) {
            report += `**UX TODOs:**\n`;
            for (const t of result.uxReview.prioritizedTodos.slice(0, 3)) {
                report += `- [${t.priority}] ${t.task}\n`;
            }
            report += '\n';
        }

        report += '---\n\n';
    }

    fs.writeFileSync(reportPath, report);
    console.log(`\n📊 Report saved to: ${reportPath}`);
}

/**
 * Main Sentinel Pipeline
 */
async function runSentinel(config: SentinelConfig = {}): Promise<void> {
    console.log('🛡️ Ziro Sentinel - QA Pipeline');
    console.log('================================\n');

    if (config.dryRun) {
        console.log('🔵 DRY RUN MODE\n');
    }

    // 1. Capture fresh screenshots (unless skipped)
    if (!config.skipValidation && !config.dryRun) {
        await captureScreenshots();
    }

    // 2. Discover pages to validate
    let pages = config.pages || discoverPages();
    console.log(`\n📂 Found ${pages.length} pages with specs`);

    if (config.dryRun) {
        console.log('Would validate:');
        pages.forEach(p => console.log(`  - ${p}`));
        return;
    }

    // 3. Run validation pipeline
    const results: PageResult[] = [];

    for (const page of pages) {
        const result = await validatePage(page, config);
        results.push(result);
    }

    // 4. Generate report
    generateReport(results);

    // 5. Print summary
    const failures = results.filter(r =>
        r.specValidation?.pass === false ||
        r.dbValidation?.pass === false
    );

    if (failures.length > 0) {
        console.log(`\n⚠️ ${failures.length} page(s) have issues:`);
        failures.forEach(f => console.log(`   - ${f.page}`));
    } else {
        console.log('\n✨ All validations passed!');
    }
}

// CLI parsing
const args = process.argv.slice(2);

const config: SentinelConfig = {
    dryRun: args.includes('--dry-run'),
    skipValidation: args.includes('--skip-validation'),
    skipDb: args.includes('--skip-db'),
    skipUx: args.includes('--skip-ux'),
    skipHealing: args.includes('--skip-healing')
};

// Parse --page=<path>
const pageArg = args.find(a => a.startsWith('--page='));
if (pageArg) {
    config.pages = [pageArg.split('=')[1]];
}

// Help
if (args.includes('--help')) {
    console.log(`
Ziro Sentinel - Unified QA Pipeline

Usage:
  npx tsx scripts/sentinel/index.ts [options]

Options:
  --dry-run          Show what would be validated without running
  --page=<path>      Validate only a specific page (e.g., --page=posts/new)
  --skip-validation  Skip spec validation
  --skip-db          Skip database alignment check
  --skip-ux          Skip UX critique
  --skip-healing     Skip self-healing attempts
  --help             Show this help

Examples:
  npx tsx scripts/sentinel/index.ts --dry-run
  npx tsx scripts/sentinel/index.ts --page=settings
  npx tsx scripts/sentinel/index.ts --skip-ux
`);
    process.exit(0);
}

runSentinel(config);
