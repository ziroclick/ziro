/**
 * YAML Parser
 * Converts YAML test definitions into executable test structures
 */
import { parse as parseYAML } from 'yaml';
import { readFileSync, existsSync } from 'fs';
import { glob } from 'glob';
import { join } from 'path';
import type { TestSuite, TestStep, TestAssertion } from './types.js';

/**
 * Parse a single YAML file into a TestSuite
 */
export function parseTestSuite(filePath: string): TestSuite {
    if (!existsSync(filePath)) {
        throw new Error(`Test suite file not found: ${filePath}`);
    }

    const content = readFileSync(filePath, 'utf-8');
    const parsed = parseYAML(content) as TestSuite;

    validateTestSuite(parsed, filePath);
    return normalizeTestSuite(parsed);
}

/**
 * Parse all YAML files in a directory
 */
export async function parseAllSuites(suitesDir: string): Promise<TestSuite[]> {
    const pattern = join(suitesDir, '**/*.{yaml,yml}');
    const files = await glob(pattern);

    if (files.length === 0) {
        console.warn(`No test suite files found in ${suitesDir}`);
        return [];
    }

    const suites: TestSuite[] = [];
    for (const file of files) {
        try {
            const suite = parseTestSuite(file);
            suites.push(suite);
        } catch (error) {
            console.error(`Error parsing ${file}:`, error);
        }
    }

    return suites;
}

/**
 * Validate a test suite structure
 */
function validateTestSuite(suite: unknown, filePath: string): void {
    const errors: string[] = [];

    if (!suite || typeof suite !== 'object') {
        throw new Error(`Invalid suite format in ${filePath}: must be an object`);
    }

    const s = suite as Record<string, unknown>;

    if (!s.suite || typeof s.suite !== 'string') {
        errors.push('Missing or invalid "suite" name');
    }

    if (!s.tests || !Array.isArray(s.tests)) {
        errors.push('Missing or invalid "tests" array');
    } else {
        (s.tests as unknown[]).forEach((test, index) => {
            const t = test as Record<string, unknown>;
            if (!t.id) errors.push(`Test ${index}: missing "id"`);
            if (!t.name) errors.push(`Test ${index}: missing "name"`);
            if (!t.steps || !Array.isArray(t.steps)) {
                errors.push(`Test ${index}: missing or invalid "steps" array`);
            }
        });
    }

    if (errors.length > 0) {
        throw new Error(`Validation errors in ${filePath}:\n  - ${errors.join('\n  - ')}`);
    }
}

/**
 * Normalize test suite with defaults
 */
function normalizeTestSuite(suite: TestSuite): TestSuite {
    return {
        ...suite,
        config: {
            timeout: 30000,
            video: true,
            screenshots: true,
            ...suite.config,
        },
        tests: suite.tests.map((test) => ({
            ...test,
            steps: test.steps.map(normalizeStep),
            expect: test.expect?.map(normalizeAssertion) || [],
        })),
    };
}

/**
 * Normalize step shorthand syntax to full format
 */
function normalizeStep(step: TestStep | string): TestStep {
    // Handle string shorthand: "click: button" -> { click: "button" }
    if (typeof step === 'string') {
        const [action, ...rest] = step.split(':');
        const value = rest.join(':').trim();
        return { [action.trim()]: value } as TestStep;
    }

    // Normalize fill shorthand
    if (typeof step.fill === 'string') {
        // "selector | value" format
        const [selector, value] = step.fill.split('|').map((s) => s.trim());
        return { ...step, fill: { selector, value } };
    }

    return step;
}

/**
 * Normalize assertion shorthand syntax
 */
function normalizeAssertion(assertion: TestAssertion | string): TestAssertion {
    if (typeof assertion === 'string') {
        // Handle shorthand: "visible: .selector" -> { visible: ".selector" }
        const [type, ...rest] = assertion.split(':');
        const value = rest.join(':').trim();
        return { [type.trim()]: value } as TestAssertion;
    }
    return assertion;
}

/**
 * Interpolate variables in test suite
 * Supports: {{timestamp}}, {{random}}, {{env.VAR_NAME}}
 */
export function interpolateVariables(
    suite: TestSuite,
    variables: Record<string, string> = {}
): TestSuite {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(7);

    const defaultVars: Record<string, string> = {
        timestamp,
        random,
        date: new Date().toISOString().split('T')[0],
        ...variables,
    };

    const interpolate = (str: string): string => {
        return str.replace(/\{\{(\w+(?:\.\w+)?)\}\}/g, (_, key: string) => {
            if (key.startsWith('env.')) {
                const envKey = key.substring(4);
                return process.env[envKey] || '';
            }
            return defaultVars[key] || '';
        });
    };

    const interpolateObject = <T>(obj: T): T => {
        if (typeof obj === 'string') {
            return interpolate(obj) as T;
        }
        if (Array.isArray(obj)) {
            return obj.map(interpolateObject) as T;
        }
        if (obj && typeof obj === 'object') {
            const result: Record<string, unknown> = {};
            for (const [key, value] of Object.entries(obj)) {
                result[key] = interpolateObject(value);
            }
            return result as T;
        }
        return obj;
    };

    return interpolateObject(suite);
}
