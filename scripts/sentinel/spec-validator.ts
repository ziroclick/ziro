import * as fs from 'fs';
import * as path from 'path';

// LLM Configuration
const NODES = [
    { name: 'Mac Mini M4', url: 'http://192.168.31.48:1234/v1/chat/completions', model: 'qwen/qwen3-vl-8b' },
    { name: 'MacBook Air M4', url: 'http://192.168.31.76:1234/v1/chat/completions', model: 'qwen/qwen3-vl-8b' }
];

export interface ValidationResult {
    pass: boolean;
    score: number;
    deviations: {
        type: 'visual' | 'functional' | 'accessibility';
        severity: 'high' | 'medium' | 'low';
        description: string;
        expected: string;
        actual: string;
    }[];
    suggestedFixes: string[];
}

async function getAvailableNode() {
    for (const node of NODES) {
        try {
            const controller = new AbortController();
            setTimeout(() => controller.abort(), 2000);
            const healthUrl = node.url.replace('/chat/completions', '/models');
            const res = await fetch(healthUrl, { signal: controller.signal });
            if (res.ok) return node;
        } catch {
            continue;
        }
    }
    return null;
}

/**
 * Validate a screenshot against a Golden Spec using Vision LLM
 */
export async function validateAgainstSpec(
    screenshotPath: string,
    specPath: string,
    pageSource?: string
): Promise<ValidationResult> {
    const node = await getAvailableNode();
    if (!node) {
        throw new Error('No LLM nodes available');
    }

    const pageName = path.basename(path.dirname(specPath));
    console.log(`🔍 Validating ${pageName} against spec...`);

    // Load the golden spec
    if (!fs.existsSync(specPath)) {
        console.warn(`⚠️ No spec found at ${specPath}`);
        return {
            pass: false,
            score: 0,
            deviations: [{
                type: 'functional',
                severity: 'high',
                description: 'Golden Spec file not found',
                expected: 'spec.md exists',
                actual: 'File missing'
            }],
            suggestedFixes: ['Run: npm run generate-specs']
        };
    }

    const spec = fs.readFileSync(specPath, 'utf-8');
    const base64Image = fs.readFileSync(screenshotPath).toString('base64');
    const dataUrl = `data:image/png;base64,${base64Image}`;

    const prompt = `
You are a QA Engineer validating a screenshot against a Golden Specification.

## GOLDEN SPECIFICATION (TRUTH):
${spec}

${pageSource ? `## PAGE SOURCE (for context):
\`\`\`html
${pageSource.slice(0, 3000)}
\`\`\`` : ''}

## TASK:
Compare the screenshot against EVERY requirement in the spec.
For each requirement, determine if it PASSES or FAILS.

Return a JSON object (no markdown, no code blocks):
{
  "pass": true/false,
  "score": 1-100,
  "deviations": [
    {
      "type": "visual" | "functional" | "accessibility",
      "severity": "high" | "medium" | "low",
      "description": "What's wrong",
      "expected": "What spec says",
      "actual": "What screenshot shows"
    }
  ],
  "suggestedFixes": ["Actionable fix instructions"]
}

If everything matches, return: {"pass": true, "score": 100, "deviations": [], "suggestedFixes": []}
`;

    try {
        const response = await fetch(node.url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: node.model,
                messages: [{
                    role: 'user',
                    content: [
                        { type: 'text', text: prompt },
                        { type: 'image_url', image_url: { url: dataUrl } }
                    ]
                }],
                temperature: 0.1,
                max_tokens: 1500
            })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const json = await response.json() as any;
        let content = json.choices[0].message.content;

        // Clean up response
        content = content.replace(/```json/g, '').replace(/```/g, '').trim();
        content = content.replace(/<think>[\s\S]*?<\/think>/g, '').trim();

        const result = JSON.parse(content) as ValidationResult;

        console.log(`${result.pass ? '✅' : '❌'} ${pageName}: Score ${result.score}/100, ${result.deviations.length} deviations`);

        return result;

    } catch (error) {
        console.error(`❌ Validation failed for ${pageName}:`, error);
        return {
            pass: false,
            score: 0,
            deviations: [{
                type: 'functional',
                severity: 'high',
                description: `Validation error: ${error}`,
                expected: 'Successful validation',
                actual: 'Error occurred'
            }],
            suggestedFixes: ['Check LLM node availability', 'Verify screenshot exists']
        };
    }
}

/**
 * Batch validate multiple pages
 */
export async function validateAllPages(
    screenshotDir: string,
    specDir: string
): Promise<Map<string, ValidationResult>> {
    const results = new Map<string, ValidationResult>();

    if (!fs.existsSync(screenshotDir)) {
        console.error(`Screenshot directory not found: ${screenshotDir}`);
        return results;
    }

    const screenshots = fs.readdirSync(screenshotDir).filter(f => f.endsWith('.png'));

    for (const screenshot of screenshots) {
        const screenshotPath = path.join(screenshotDir, screenshot);

        // Try to find matching spec (e.g., "posts_new.png" -> specs/admin/posts/new/spec.md)
        const pagePath = screenshot.replace('.png', '').replace(/_/g, '/');
        const specPath = path.join(specDir, pagePath, 'spec.md');

        if (fs.existsSync(specPath)) {
            const result = await validateAgainstSpec(screenshotPath, specPath);
            results.set(screenshot, result);
        } else {
            console.warn(`⚠️ No spec found for ${screenshot}`);
        }
    }

    return results;
}

// CLI execution
if (import.meta.url === `file://${process.argv[1]}`) {
    const args = process.argv.slice(2);

    if (args.length < 2) {
        console.log('Usage: npx tsx spec-validator.ts <screenshot.png> <spec.md>');
        process.exit(1);
    }

    const [screenshotPath, specPath] = args;

    validateAgainstSpec(screenshotPath, specPath).then(result => {
        console.log('\n📊 Validation Result:');
        console.log(JSON.stringify(result, null, 2));
    });
}
