/**
 * Documentation Reporter
 * Generates markdown reports with embedded videos and screenshots
 */
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, relative, basename } from 'path';
import type { SuiteResult, TestResult, QAFrameworkConfig } from './types.js';

export class Reporter {
    private config: QAFrameworkConfig;

    constructor(config: QAFrameworkConfig) {
        this.config = config;
    }

    /**
     * Generate a markdown report for a suite result
     */
    generateSuiteReport(result: SuiteResult): string {
        const reportsDir = join(this.config.outputDir, 'reports');
        if (!existsSync(reportsDir)) {
            mkdirSync(reportsDir, { recursive: true });
        }

        const content = this.buildMarkdownReport(result);
        const fileName = `${this.slugify(result.suite)}-${Date.now()}.md`;
        const filePath = join(reportsDir, fileName);

        writeFileSync(filePath, content, 'utf-8');
        console.log(`📄 Report generated: ${filePath}`);

        return filePath;
    }

    /**
     * Generate an index report for multiple suite results
     */
    generateIndexReport(results: SuiteResult[]): string {
        const reportsDir = join(this.config.outputDir, 'reports');
        if (!existsSync(reportsDir)) {
            mkdirSync(reportsDir, { recursive: true });
        }

        const content = this.buildIndexReport(results);
        const filePath = join(reportsDir, 'index.md');

        writeFileSync(filePath, content, 'utf-8');
        console.log(`📄 Index report generated: ${filePath}`);

        return filePath;
    }

    private buildMarkdownReport(result: SuiteResult): string {
        const statusEmoji = result.status === 'passed' ? '✅' : '❌';
        const lines: string[] = [];

        // Header
        lines.push(`# ${statusEmoji} ${result.suite}`);
        lines.push('');
        lines.push(`> **Generated**: ${new Date().toISOString()}`);
        lines.push(`> **Duration**: ${this.formatDuration(result.duration)}`);
        lines.push(`> **Status**: ${result.passed} passed, ${result.failed} failed, ${result.skipped} skipped`);
        lines.push('');
        lines.push('---');
        lines.push('');

        // Summary Table
        lines.push('## Summary');
        lines.push('');
        lines.push('| Test | Status | Duration | Video |');
        lines.push('|------|--------|----------|-------|');

        for (const test of result.tests) {
            const status = test.status === 'passed' ? '✅' : test.status === 'failed' ? '❌' : '⏭️';
            const duration = this.formatDuration(test.duration);
            const videoLink = test.video ? `[📹 View](${this.getRelativePath(test.video)})` : '-';
            lines.push(`| ${test.name} | ${status} | ${duration} | ${videoLink} |`);
        }
        lines.push('');

        // Detailed Results
        lines.push('## Detailed Results');
        lines.push('');

        for (const test of result.tests) {
            lines.push(this.buildTestDetails(test));
        }

        return lines.join('\n');
    }

    private buildTestDetails(test: TestResult): string {
        const lines: string[] = [];
        const statusEmoji = test.status === 'passed' ? '✅' : test.status === 'failed' ? '❌' : '⏭️';

        lines.push(`### ${statusEmoji} ${test.name}`);
        lines.push('');
        lines.push(`**ID**: \`${test.id}\``);
        lines.push(`**Duration**: ${this.formatDuration(test.duration)}`);
        lines.push('');

        // Video embed
        if (test.video) {
            const videoPath = this.getRelativePath(test.video);
            lines.push(`**Recording**: [${basename(test.video)}](${videoPath})`);
            lines.push('');
        }

        // Error message
        if (test.error) {
            lines.push('> [!CAUTION]');
            lines.push(`> ${test.error}`);
            lines.push('');
        }

        // Steps
        if (test.steps.length > 0) {
            lines.push('<details>');
            lines.push('<summary>Steps executed</summary>');
            lines.push('');
            lines.push('| # | Action | Status | Duration |');
            lines.push('|---|--------|--------|----------|');

            test.steps.forEach((step, index) => {
                const action = this.formatStepAction(step.step as unknown as Record<string, unknown>);
                const status = step.status === 'passed' ? '✅' : step.status === 'failed' ? '❌' : '⏭️';
                lines.push(`| ${index + 1} | ${action} | ${status} | ${step.duration}ms |`);
            });

            lines.push('');
            lines.push('</details>');
            lines.push('');
        }

        lines.push('---');
        lines.push('');

        return lines.join('\n');
    }

    private buildIndexReport(results: SuiteResult[]): string {
        const lines: string[] = [];
        const totalPassed = results.reduce((acc, r) => acc + r.passed, 0);
        const totalFailed = results.reduce((acc, r) => acc + r.failed, 0);
        const totalSkipped = results.reduce((acc, r) => acc + r.skipped, 0);
        const allPassed = totalFailed === 0;

        lines.push(`# 📊 QA Test Results`);
        lines.push('');
        lines.push(`> **Generated**: ${new Date().toISOString()}`);
        lines.push(`> **Status**: ${allPassed ? '✅ All Passed' : '❌ Some Failed'}`);
        lines.push('');
        lines.push('---');
        lines.push('');

        // Summary Stats
        lines.push('## Overall Summary');
        lines.push('');
        lines.push('| Metric | Value |');
        lines.push('|--------|-------|');
        lines.push(`| Total Suites | ${results.length} |`);
        lines.push(`| Total Tests | ${totalPassed + totalFailed + totalSkipped} |`);
        lines.push(`| ✅ Passed | ${totalPassed} |`);
        lines.push(`| ❌ Failed | ${totalFailed} |`);
        lines.push(`| ⏭️ Skipped | ${totalSkipped} |`);
        lines.push('');

        // Suite Results
        lines.push('## Suites');
        lines.push('');
        lines.push('| Suite | Status | Passed | Failed | Report |');
        lines.push('|-------|--------|--------|--------|--------|');

        for (const result of results) {
            const status = result.status === 'passed' ? '✅' : '❌';
            const reportLink = `[View](${this.slugify(result.suite)}.md)`;
            lines.push(`| ${result.suite} | ${status} | ${result.passed} | ${result.failed} | ${reportLink} |`);
        }
        lines.push('');

        // Failed Tests Quick View
        const failedTests = results.flatMap((r) =>
            r.tests.filter((t) => t.status === 'failed').map((t) => ({ suite: r.suite, test: t }))
        );

        if (failedTests.length > 0) {
            lines.push('## ❌ Failed Tests');
            lines.push('');
            for (const { suite, test } of failedTests) {
                lines.push(`### ${suite} > ${test.name}`);
                if (test.error) {
                    lines.push('```');
                    lines.push(test.error);
                    lines.push('```');
                }
                lines.push('');
            }
        }

        return lines.join('\n');
    }

    private formatStepAction(step: Record<string, unknown>): string {
        const entries = Object.entries(step);
        if (entries.length === 0) return 'unknown';

        const [action, value] = entries[0];
        if (typeof value === 'string') {
            return `\`${action}\`: ${this.truncate(value, 40)}`;
        }
        if (typeof value === 'object' && value !== null) {
            return `\`${action}\`: ${JSON.stringify(value).substring(0, 40)}...`;
        }
        return `\`${action}\``;
    }

    private getRelativePath(absolutePath: string): string {
        return relative(join(this.config.outputDir, 'reports'), absolutePath);
    }

    private formatDuration(ms: number): string {
        if (ms < 1000) return `${ms}ms`;
        return `${(ms / 1000).toFixed(2)}s`;
    }

    private slugify(text: string): string {
        return text
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }

    private truncate(str: string, maxLength: number): string {
        return str.length > maxLength ? str.substring(0, maxLength) + '...' : str;
    }
}
