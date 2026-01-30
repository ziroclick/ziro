/**
 * LLM-Friendly Reporter
 * Generates structured JSON output designed for LLM consumption
 * Includes error context, page snapshots, and suggested fixes
 */
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import type { SuiteResult, TestResult, StepResult, QAFrameworkConfig } from './types.js';

// ============================================================
// LLM OUTPUT TYPES
// ============================================================

export interface LLMErrorContext {
    type: 'ELEMENT_NOT_FOUND' | 'TIMEOUT' | 'NAVIGATION_FAILED' | 'ASSERTION_FAILED' | 'NETWORK_ERROR' | 'UNKNOWN';
    message: string;
    selector?: string;
    expectedValue?: string;
    actualValue?: string;
    suggestedFix?: string;
}

export interface PageSnapshot {
    url: string;
    title?: string;
    visibleElements: {
        buttons: string[];
        inputs: string[];
        links: string[];
        headings: string[];
        forms: string[];
    };
    screenshotPath?: string;
}

export interface LLMTestResult {
    testId: string;
    testName: string;
    status: 'PASSED' | 'FAILED' | 'SKIPPED';
    duration: number;
    error?: LLMErrorContext;
    pageSnapshot?: PageSnapshot;
    steps: LLMStepResult[];
    videoPath?: string;
    llmPrompt?: string;
}

export interface LLMStepResult {
    action: string;
    selector?: string;
    value?: string;
    status: 'PASSED' | 'FAILED' | 'SKIPPED';
    duration: number;
    error?: string;
}

export interface LLMSuiteResult {
    suite: string;
    status: 'PASSED' | 'FAILED';
    summary: {
        total: number;
        passed: number;
        failed: number;
        skipped: number;
        duration: number;
    };
    tests: LLMTestResult[];
    failedTestsForLLM: string[];
    timestamp: string;
}

export interface LLMReport {
    generated: string;
    project: string;
    results: LLMSuiteResult[];
    overallStatus: 'PASSED' | 'FAILED';
    llmSummary: string;
    issuesForResolution: LLMIssue[];
}

export interface LLMIssue {
    testId: string;
    testName: string;
    suite: string;
    errorType: string;
    problem: string;
    context: string;
    suggestedAction: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

// ============================================================
// LLM REPORTER CLASS
// ============================================================

export class LLMReporter {
    private config: QAFrameworkConfig;

    constructor(config: QAFrameworkConfig) {
        this.config = config;
    }

    /**
     * Generate LLM-friendly JSON report
     */
    generateLLMReport(results: SuiteResult[], projectName = 'Unknown'): string {
        const reportsDir = join(this.config.outputDir, 'reports');
        if (!existsSync(reportsDir)) {
            mkdirSync(reportsDir, { recursive: true });
        }

        const llmResults = results.map((r) => this.transformSuiteResult(r));
        const issues = this.extractIssues(llmResults);
        const overallStatus = llmResults.some((r) => r.status === 'FAILED') ? 'FAILED' : 'PASSED';

        const report: LLMReport = {
            generated: new Date().toISOString(),
            project: projectName,
            results: llmResults,
            overallStatus,
            llmSummary: this.generateLLMSummary(llmResults, issues),
            issuesForResolution: issues,
        };

        const filePath = join(reportsDir, 'llm-report.json');
        writeFileSync(filePath, JSON.stringify(report, null, 2), 'utf-8');
        console.log(`🤖 LLM Report generated: ${filePath}`);

        // Also generate markdown version for human review
        const markdownPath = join(reportsDir, 'llm-issues.md');
        writeFileSync(markdownPath, this.generateIssuesMarkdown(issues), 'utf-8');
        console.log(`📝 Issues Markdown: ${markdownPath}`);

        return filePath;
    }

    private transformSuiteResult(result: SuiteResult): LLMSuiteResult {
        const tests = result.tests.map((t) => this.transformTestResult(t));
        const failedTestsForLLM = tests
            .filter((t) => t.status === 'FAILED')
            .map((t) => t.llmPrompt || `Test ${t.testName} failed: ${t.error?.message}`);

        return {
            suite: result.suite,
            status: result.status === 'passed' ? 'PASSED' : 'FAILED',
            summary: {
                total: result.tests.length,
                passed: result.passed,
                failed: result.failed,
                skipped: result.skipped,
                duration: result.duration,
            },
            tests,
            failedTestsForLLM,
            timestamp: result.startedAt,
        };
    }

    private transformTestResult(test: TestResult): LLMTestResult {
        const error = test.error ? this.parseError(test.error) : undefined;
        const steps = test.steps.map((s) => this.transformStepResult(s));

        const llmPrompt = error
            ? this.generateTestPrompt(test.name, error)
            : undefined;

        return {
            testId: test.id,
            testName: test.name,
            status: test.status === 'passed' ? 'PASSED' : test.status === 'failed' ? 'FAILED' : 'SKIPPED',
            duration: test.duration,
            error,
            steps,
            videoPath: test.video,
            llmPrompt,
        };
    }

    private transformStepResult(step: StepResult): LLMStepResult {
        const stepData = step.step as Record<string, unknown>;
        const [action, value] = Object.entries(stepData)[0] || ['unknown', undefined];

        let selector: string | undefined;
        let actionValue: string | undefined;

        if (typeof value === 'string') {
            if (action === 'goto') {
                actionValue = value;
            } else {
                selector = value;
            }
        } else if (typeof value === 'object' && value !== null) {
            const v = value as Record<string, string>;
            selector = v.selector;
            actionValue = v.value || v.text;
        }

        return {
            action,
            selector,
            value: actionValue,
            status: step.status === 'passed' ? 'PASSED' : step.status === 'failed' ? 'FAILED' : 'SKIPPED',
            duration: step.duration,
            error: step.error,
        };
    }

    private parseError(errorMessage: string): LLMErrorContext {
        // Detect error type from message
        let type: LLMErrorContext['type'] = 'UNKNOWN';
        let suggestedFix: string | undefined;
        let selector: string | undefined;

        // Parse common Playwright error patterns
        if (errorMessage.includes('net::ERR_CONNECTION_REFUSED')) {
            type = 'NETWORK_ERROR';
            suggestedFix = 'El servidor no está corriendo. Iniciar con: pnpm dev';
        } else if (errorMessage.includes('Timeout') || errorMessage.includes('timeout')) {
            type = 'TIMEOUT';
            suggestedFix = 'Aumentar timeout o verificar que el elemento existe';
        } else if (errorMessage.includes('waiting for selector') || errorMessage.includes('locator')) {
            type = 'ELEMENT_NOT_FOUND';
            // Try to extract selector from error
            const selectorMatch = errorMessage.match(/selector "([^"]+)"/);
            if (selectorMatch) {
                selector = selectorMatch[1];
            }
            suggestedFix = 'Verificar que el selector es correcto y el elemento existe en la página';
        } else if (errorMessage.includes('Expected') && errorMessage.includes('got')) {
            type = 'ASSERTION_FAILED';
        } else if (errorMessage.includes('navigating to')) {
            type = 'NAVIGATION_FAILED';
            suggestedFix = 'Verificar que la URL es accesible';
        }

        return {
            type,
            message: errorMessage,
            selector,
            suggestedFix,
        };
    }

    private generateTestPrompt(testName: string, error: LLMErrorContext): string {
        const prompts: Record<LLMErrorContext['type'], string> = {
            NETWORK_ERROR: `El test "${testName}" falló porque el servidor no está accesible. Error: ${error.message}. Acción requerida: Iniciar el servidor de desarrollo.`,
            TIMEOUT: `El test "${testName}" excedió el tiempo de espera. Selector: ${error.selector || 'N/A'}. Sugerencia: ${error.suggestedFix}`,
            ELEMENT_NOT_FOUND: `El test "${testName}" no encontró el elemento. Selector buscado: "${error.selector}". Acción: Actualizar el selector en el archivo YAML o verificar que el elemento existe.`,
            ASSERTION_FAILED: `El test "${testName}" falló una aserción. ${error.message}. Revisar la lógica del test o el comportamiento esperado.`,
            NAVIGATION_FAILED: `El test "${testName}" no pudo navegar. ${error.message}. Verificar rutas y servidor.`,
            UNKNOWN: `El test "${testName}" falló con error: ${error.message}. Revisar logs para más detalles.`,
        };

        return prompts[error.type];
    }

    private extractIssues(results: LLMSuiteResult[]): LLMIssue[] {
        const issues: LLMIssue[] = [];

        for (const suite of results) {
            for (const test of suite.tests) {
                if (test.status === 'FAILED' && test.error) {
                    issues.push({
                        testId: test.testId,
                        testName: test.testName,
                        suite: suite.suite,
                        errorType: test.error.type,
                        problem: test.error.message,
                        context: test.llmPrompt || '',
                        suggestedAction: test.error.suggestedFix || 'Revisar el test manualmente',
                        priority: this.calculatePriority(test.error.type),
                    });
                }
            }
        }

        // Sort by priority
        return issues.sort((a, b) => {
            const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        });
    }

    private calculatePriority(errorType: LLMErrorContext['type']): 'HIGH' | 'MEDIUM' | 'LOW' {
        switch (errorType) {
            case 'NETWORK_ERROR':
                return 'HIGH';
            case 'NAVIGATION_FAILED':
                return 'HIGH';
            case 'ELEMENT_NOT_FOUND':
                return 'MEDIUM';
            case 'TIMEOUT':
                return 'MEDIUM';
            case 'ASSERTION_FAILED':
                return 'LOW';
            default:
                return 'MEDIUM';
        }
    }

    private generateLLMSummary(results: LLMSuiteResult[], issues: LLMIssue[]): string {
        const totalTests = results.reduce((acc, r) => acc + r.summary.total, 0);
        const passedTests = results.reduce((acc, r) => acc + r.summary.passed, 0);
        const failedTests = results.reduce((acc, r) => acc + r.summary.failed, 0);

        if (failedTests === 0) {
            return `✅ Todos los ${totalTests} tests pasaron exitosamente. No hay issues que resolver.`;
        }

        const highPriority = issues.filter((i) => i.priority === 'HIGH').length;
        const mediumPriority = issues.filter((i) => i.priority === 'MEDIUM').length;

        let summary = `❌ ${failedTests}/${totalTests} tests fallaron.\n\n`;
        summary += `**Issues por resolver:**\n`;
        summary += `- 🔴 Alta prioridad: ${highPriority}\n`;
        summary += `- 🟡 Media prioridad: ${mediumPriority}\n`;
        summary += `- 🟢 Baja prioridad: ${issues.length - highPriority - mediumPriority}\n\n`;

        if (highPriority > 0) {
            summary += `**Acción inmediata requerida:**\n`;
            issues
                .filter((i) => i.priority === 'HIGH')
                .slice(0, 3)
                .forEach((issue) => {
                    summary += `- ${issue.testName}: ${issue.suggestedAction}\n`;
                });
        }

        return summary;
    }

    private generateIssuesMarkdown(issues: LLMIssue[]): string {
        const lines: string[] = [];

        lines.push('# 🤖 Issues para Resolver (LLM-Ready)');
        lines.push('');
        lines.push(`> Generado: ${new Date().toISOString()}`);
        lines.push(`> Total issues: ${issues.length}`);
        lines.push('');
        lines.push('---');
        lines.push('');

        // Group by priority
        const priorities = ['HIGH', 'MEDIUM', 'LOW'] as const;
        const emojis = { HIGH: '🔴', MEDIUM: '🟡', LOW: '🟢' };

        for (const priority of priorities) {
            const priorityIssues = issues.filter((i) => i.priority === priority);
            if (priorityIssues.length === 0) continue;

            lines.push(`## ${emojis[priority]} ${priority} Priority (${priorityIssues.length})`);
            lines.push('');

            for (const issue of priorityIssues) {
                lines.push(`### ${issue.testName}`);
                lines.push('');
                lines.push(`**Suite:** ${issue.suite}`);
                lines.push(`**Error Type:** \`${issue.errorType}\``);
                lines.push('');
                lines.push('**Problema:**');
                lines.push('```');
                lines.push(issue.problem.substring(0, 500));
                lines.push('```');
                lines.push('');
                lines.push(`**Acción Sugerida:** ${issue.suggestedAction}`);
                lines.push('');
                lines.push('---');
                lines.push('');
            }
        }

        // LLM prompt section
        lines.push('## 💬 Prompt para LLM');
        lines.push('');
        lines.push('Copia este prompt para que un LLM resuelva los issues:');
        lines.push('');
        lines.push('```');
        lines.push('Los siguientes tests E2E fallaron. Por favor revisa cada issue y sugiere código para resolverlo:');
        lines.push('');
        issues.forEach((issue, i) => {
            lines.push(`${i + 1}. Test: ${issue.testName}`);
            lines.push(`   Error: ${issue.errorType}`);
            lines.push(`   Problema: ${issue.problem.substring(0, 200)}`);
            lines.push(`   Sugerencia: ${issue.suggestedAction}`);
            lines.push('');
        });
        lines.push('```');

        return lines.join('\n');
    }
}
