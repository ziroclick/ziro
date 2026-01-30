/**
 * @ziro/qa-framework
 * Parametric E2E Testing Framework with auto-documentation
 */

// Types
export type {
    TestSuite,
    TestCase,
    TestStep,
    TestAssertion,
    TestSuiteConfig,
    TestResult,
    SuiteResult,
    StepResult,
    QAFrameworkConfig,
} from './types.js';

export { DEFAULT_CONFIG } from './types.js';

// Parser
export { parseTestSuite, parseAllSuites, interpolateVariables } from './parser.js';

// Executor
export { TestExecutor } from './executor.js';

// Reporter
export { Reporter } from './reporter.js';

// LLM Reporter
export { LLMReporter } from './llm-reporter.js';
export type { LLMReport, LLMIssue, LLMTestResult, LLMErrorContext } from './llm-reporter.js';

// Discovery
export { PageDiscovery } from './discovery.js';
export type { DiscoveryResult, DiscoveredPage, SuggestedTest } from './discovery.js';

// V3 - Atomic Reporter
export { AtomicReporter } from './atomic-reporter.js';
export type { AtomicIssue, AtomicReport, AtomicAction } from './atomic-reporter.js';

// V3 - Code Mapper
export { CodeMapper } from './code-mapper.js';
export type { CodeMapResult, SelectorMapping, ComponentInfo } from './code-mapper.js';

// V3 - Mock Detector
export { MockDetector, isMockValue } from './mock-detector.js';
export type { MockDetection, MockReport } from './mock-detector.js';

// Convenience function for programmatic use
import { parseAllSuites, interpolateVariables } from './parser.js';
import { TestExecutor } from './executor.js';
import { Reporter } from './reporter.js';
import type { QAFrameworkConfig, SuiteResult } from './types.js';
import { DEFAULT_CONFIG } from './types.js';

export async function runQA(
    config: Partial<QAFrameworkConfig> = {}
): Promise<SuiteResult[]> {
    const finalConfig = { ...DEFAULT_CONFIG, ...config };

    const suites = await parseAllSuites(finalConfig.suitesDir);
    if (suites.length === 0) {
        console.log('No test suites found');
        return [];
    }

    const executor = new TestExecutor(finalConfig);
    await executor.init();

    const results: SuiteResult[] = [];
    for (const rawSuite of suites) {
        const suite = interpolateVariables(rawSuite);
        const result = await executor.runSuite(suite);
        results.push(result);
    }

    await executor.cleanup();

    const reporter = new Reporter(finalConfig);
    for (const result of results) {
        reporter.generateSuiteReport(result);
    }
    reporter.generateIndexReport(results);

    return results;
}
