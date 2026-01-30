/**
 * Atomic Reporter V3
 * Generates atomic, streaming-friendly reports
 * Each failure = 1 actionable JSON for LLM
 */
import { writeFileSync, existsSync, mkdirSync, rmSync, readdirSync } from 'fs';
import { join, basename } from 'path';
import type { SuiteResult, TestResult, QAFrameworkConfig } from './types.js';
import { CodeMapper, type SelectorMapping } from './code-mapper.js';

// ============================================================
// ATOMIC TYPES
// ============================================================

export interface AtomicAction {
    type: 'CHANGE_SELECTOR' | 'FIX_COMPONENT' | 'ADD_ELEMENT' | 'FIX_API' | 'ADD_DATA_TESTID' | 'CHECK_MOCK' | 'UNKNOWN';
    description: string;
}

export interface AtomicIssue {
    id: string;
    testId: string;
    testName: string;
    suite: string;
    timestamp: string;

    // Error context
    error: {
        type: string;
        message: string;
        selector?: string;
    };

    // Code mapping
    codeContext?: {
        file: string;
        relativePath: string;
        lineRange: [number, number];
        relevantCode: string;
        component?: string;
    };

    // Atomic action
    action: AtomicAction;

    // Alternatives
    suggestedSelectors: string[];

    // Mock detection
    isMock: boolean;
    mockIndicators: string[];

    // Priority
    priority: 'critical' | 'high' | 'medium' | 'low';

    // LLM prompt (ready to use)
    llmPrompt: string;
}

export interface AtomicReport {
    projectRoot: string;
    timestamp: string;
    totalTests: number;
    passed: number;
    failed: number;
    issues: AtomicIssue[];
    hygiene: {
        cleaned: number;
        retained: number;
    };
}

// ============================================================
// ATOMIC REPORTER CLASS
// ============================================================

export class AtomicReporter {
    private config: QAFrameworkConfig;
    private codeMapper: CodeMapper;
    private issues: AtomicIssue[] = [];
    private issueCounter = 0;

    constructor(config: QAFrameworkConfig, projectRoot: string) {
        this.config = config;
        this.codeMapper = new CodeMapper(projectRoot);
    }

    /**
     * Initialize code mapping (scan codebase)
     */
    async init(): Promise<void> {
        await this.codeMapper.scan(['apps', 'src', 'packages']);
    }

    /**
     * Process a test result atomically
     */
    processTest(test: TestResult, suiteName: string): AtomicIssue | null {
        if (test.status === 'passed') return null;

        this.issueCounter++;
        const issue = this.createAtomicIssue(test, suiteName);
        this.issues.push(issue);

        // Write individual issue file (atomic)
        this.writeAtomicIssue(issue);

        return issue;
    }

    /**
     * Generate final atomic report
     */
    generateReport(results: SuiteResult[]): AtomicReport {
        const totalTests = results.reduce((acc, r) => acc + r.tests.length, 0);
        const passed = results.reduce((acc, r) => acc + r.passed, 0);
        const failed = results.reduce((acc, r) => acc + r.failed, 0);

        // Auto-hygiene
        const hygiene = this.autoHygiene();

        const report: AtomicReport = {
            projectRoot: this.config.suitesDir.replace('/qa-suites', ''),
            timestamp: new Date().toISOString(),
            totalTests,
            passed,
            failed,
            issues: this.issues,
            hygiene,
        };

        // Write consolidated report
        const reportsDir = join(this.config.outputDir, 'atomic');
        if (!existsSync(reportsDir)) {
            mkdirSync(reportsDir, { recursive: true });
        }

        writeFileSync(
            join(reportsDir, 'report.json'),
            JSON.stringify(report, null, 2),
            'utf-8'
        );

        // Write LLM-ready summary
        this.writeLLMSummary(report);

        console.log(`⚛️  Atomic Report: ${this.issues.length} issues`);

        return report;
    }

    /**
     * Stream issue in real-time (for watch mode)
     */
    streamIssue(issue: AtomicIssue): void {
        // Output to stdout for real-time consumption
        console.log('\n' + '─'.repeat(60));
        console.log(`⚛️  ISSUE #${issue.id}`);
        console.log('─'.repeat(60));
        console.log(`Test: ${issue.testName}`);
        console.log(`Error: ${issue.error.type}`);
        if (issue.codeContext) {
            console.log(`File: ${issue.codeContext.relativePath}:${issue.codeContext.lineRange[0]}`);
        }
        console.log(`Action: ${issue.action.type} - ${issue.action.description}`);
        console.log('─'.repeat(60) + '\n');
    }

    // ============================================================
    // PRIVATE METHODS
    // ============================================================

    private createAtomicIssue(test: TestResult, suiteName: string): AtomicIssue {
        const errorMessage = test.error || 'Unknown error';
        const errorType = this.classifyError(errorMessage);
        const selector = this.extractSelector(errorMessage);

        // Find code context
        let codeContext: AtomicIssue['codeContext'] | undefined;
        let suggestedSelectors: string[] = [];
        let isMock = false;
        let mockIndicators: string[] = [];

        if (selector) {
            const mapping = this.codeMapper.findSelector(selector);
            if (mapping && mapping.locations.length > 0) {
                const loc = mapping.locations[0];
                codeContext = {
                    file: loc.file,
                    relativePath: loc.relativePath,
                    lineRange: [loc.startLine, loc.endLine],
                    relevantCode: loc.code,
                    component: loc.component,
                };
                suggestedSelectors = mapping.alternatives;
            }

            // Get suggestions even without mapping
            const fix = this.codeMapper.getSuggestedFix(selector, test.id);
            if (fix.alternatives.length > 0) {
                suggestedSelectors = [...new Set([...suggestedSelectors, ...fix.alternatives])];
            }
        }

        // Determine action
        const action = this.determineAction(errorType, codeContext, selector);

        // Calculate priority
        const priority = this.calculatePriority(errorType, codeContext);

        // Generate LLM prompt
        const llmPrompt = this.generateLLMPrompt(test, errorType, codeContext, action, suggestedSelectors);

        return {
            id: `issue-${this.issueCounter}`,
            testId: test.id,
            testName: test.name,
            suite: suiteName,
            timestamp: new Date().toISOString(),
            error: {
                type: errorType,
                message: errorMessage,
                selector,
            },
            codeContext,
            action,
            suggestedSelectors,
            isMock,
            mockIndicators,
            priority,
            llmPrompt,
        };
    }

    private classifyError(message: string): string {
        if (message.includes('net::ERR_CONNECTION')) return 'NETWORK_ERROR';
        if (message.includes('Timeout')) return 'TIMEOUT';
        if (message.includes('waiting for locator') || message.includes('not found')) return 'ELEMENT_NOT_FOUND';
        if (message.includes('Expected') && message.includes('got')) return 'ASSERTION_FAILED';
        if (message.includes('navigating to')) return 'NAVIGATION_FAILED';
        return 'UNKNOWN';
    }

    private extractSelector(message: string): string | undefined {
        // Extract from error messages
        const patterns = [
            /locator\('([^']+)'\)/,
            /selector "([^"]+)"/,
            /waiting for locator\('([^']+)'\)/,
            /locator\("([^"]+)"\)/,
        ];

        for (const pattern of patterns) {
            const match = message.match(pattern);
            if (match) return match[1];
        }

        return undefined;
    }

    private determineAction(errorType: string, codeContext?: AtomicIssue['codeContext'], selector?: string): AtomicAction {
        if (errorType === 'NETWORK_ERROR') {
            return {
                type: 'FIX_API',
                description: 'Start the API server or check network connectivity',
            };
        }

        if (errorType === 'ELEMENT_NOT_FOUND') {
            if (codeContext) {
                return {
                    type: 'CHANGE_SELECTOR',
                    description: `Update selector in test. Element found in ${codeContext.relativePath}:${codeContext.lineRange[0]}`,
                };
            }
            return {
                type: 'ADD_DATA_TESTID',
                description: `Add data-testid to element matching "${selector}" in the component`,
            };
        }

        if (errorType === 'TIMEOUT') {
            return {
                type: 'FIX_COMPONENT',
                description: 'Element loads too slowly. Check component rendering or increase timeout.',
            };
        }

        if (errorType === 'ASSERTION_FAILED') {
            return {
                type: 'FIX_COMPONENT',
                description: 'Component behavior does not match expected. Review business logic.',
            };
        }

        return {
            type: 'UNKNOWN',
            description: 'Manual investigation required',
        };
    }

    private calculatePriority(errorType: string, codeContext?: AtomicIssue['codeContext']): AtomicIssue['priority'] {
        if (errorType === 'NETWORK_ERROR') return 'critical';
        if (errorType === 'NAVIGATION_FAILED') return 'critical';
        if (errorType === 'ELEMENT_NOT_FOUND' && !codeContext) return 'high';
        if (errorType === 'ELEMENT_NOT_FOUND') return 'medium';
        if (errorType === 'TIMEOUT') return 'medium';
        return 'low';
    }

    private generateLLMPrompt(
        test: TestResult,
        errorType: string,
        codeContext?: AtomicIssue['codeContext'],
        action?: AtomicAction,
        alternatives?: string[]
    ): string {
        let prompt = `## Issue: ${test.name}\n\n`;
        prompt += `**Error Type:** ${errorType}\n`;
        prompt += `**Test ID:** ${test.id}\n\n`;

        if (codeContext) {
            prompt += `**Source File:** \`${codeContext.relativePath}\` (line ${codeContext.lineRange[0]})\n`;
            prompt += `**Component:** ${codeContext.component || 'Unknown'}\n\n`;
        }

        prompt += `**Action Required:** ${action?.type || 'INVESTIGATE'}\n`;
        prompt += `${action?.description || 'Manual review needed'}\n\n`;

        if (alternatives && alternatives.length > 0) {
            prompt += `**Alternative Selectors:**\n`;
            alternatives.forEach((alt) => {
                prompt += `- \`${alt}\`\n`;
            });
        }

        return prompt;
    }

    private writeAtomicIssue(issue: AtomicIssue): void {
        const atomicDir = join(this.config.outputDir, 'atomic', 'issues');
        if (!existsSync(atomicDir)) {
            mkdirSync(atomicDir, { recursive: true });
        }

        writeFileSync(
            join(atomicDir, `${issue.id}.json`),
            JSON.stringify(issue, null, 2),
            'utf-8'
        );
    }

    private writeLLMSummary(report: AtomicReport): void {
        const atomicDir = join(this.config.outputDir, 'atomic');
        const lines: string[] = [];

        lines.push('# 🤖 Atomic Issues for LLM');
        lines.push('');
        lines.push(`> Generated: ${report.timestamp}`);
        lines.push(`> Total: ${report.totalTests} tests, ${report.failed} failures`);
        lines.push('');
        lines.push('---');
        lines.push('');

        // Group by priority
        const priorities = ['critical', 'high', 'medium', 'low'] as const;
        const emojis = { critical: '🔴', high: '🟠', medium: '🟡', low: '🟢' };

        for (const priority of priorities) {
            const issues = report.issues.filter((i) => i.priority === priority);
            if (issues.length === 0) continue;

            lines.push(`## ${emojis[priority]} ${priority.toUpperCase()} (${issues.length})`);
            lines.push('');

            for (const issue of issues) {
                lines.push(`### ${issue.testName}`);
                lines.push('');
                lines.push(issue.llmPrompt);
                lines.push('');
                lines.push('---');
                lines.push('');
            }
        }

        writeFileSync(join(atomicDir, 'llm-summary.md'), lines.join('\n'), 'utf-8');
    }

    /**
     * Auto-hygiene: Clean old reports, keep only what's needed
     */
    private autoHygiene(): { cleaned: number; retained: number } {
        const dirs = [
            join(this.config.outputDir, 'atomic', 'issues'),
            join(this.config.outputDir, 'recordings'),
            join(this.config.outputDir, 'screenshots'),
        ];

        let cleaned = 0;
        let retained = 0;

        for (const dir of dirs) {
            if (!existsSync(dir)) continue;

            const files = readdirSync(dir);
            const now = Date.now();
            const maxAge = 24 * 60 * 60 * 1000; // 24 hours

            for (const file of files) {
                const filePath = join(dir, file);
                try {
                    const stat = require('fs').statSync(filePath);
                    const age = now - stat.mtimeMs;

                    // Keep recent files and files with current issues
                    const isCurrentIssue = this.issues.some((i) => file.includes(i.id));
                    const isRecent = age < maxAge;

                    if (!isCurrentIssue && !isRecent) {
                        rmSync(filePath);
                        cleaned++;
                    } else {
                        retained++;
                    }
                } catch {
                    // Skip errors
                }
            }
        }

        if (cleaned > 0) {
            console.log(`🧹 Auto-hygiene: Cleaned ${cleaned} old files`);
        }

        return { cleaned, retained };
    }
}
