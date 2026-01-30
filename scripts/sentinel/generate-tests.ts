import * as fs from 'fs';
import * as path from 'path';

const PROJ_ROOT = process.cwd();
const SPECS_DIR = path.resolve(PROJ_ROOT, 'specs/admin');
const TESTS_DIR = path.resolve(PROJ_ROOT, 'tests/generated');

// Nodes Configuration (Load Balanced)
const NODES = [
    { name: 'Mac Mini (M4)', url: 'http://192.168.31.48:1234/v1/chat/completions', model: 'qwen/qwen3-vl-8b' },
    { name: 'MacBook Air (M2)', url: 'http://192.168.31.76:1234/v1/chat/completions', model: 'qwen/qwen3-vl-8b' } // Replace with actual model if different
];

// Ensure test output dir exists
if (!fs.existsSync(TESTS_DIR)) fs.mkdirSync(TESTS_DIR, { recursive: true });

// ===========================================
// CORE LOGIC
// ===========================================

async function generateTest(node: typeof NODES[0], specPath: string, variablesPath: string, outputPath: string) {
    const useCases = fs.readFileSync(specPath, 'utf-8');
    const variables = fs.existsSync(variablesPath) ? fs.readFileSync(variablesPath, 'utf-8') : 'No variables file found.';

    // console.log(`[${node.name}] 🧪 Generating ${path.basename(path.dirname(specPath))}...`);

    const prompt = `
You are a QA Automation Engineer utilizing Playwright for E2E testing.
Your task is to write a strictly typed TypeScript Playwright test file based on the provided Use Cases.

### INPUT: Use Cases
${useCases}

### INPUT: Context & Selectors (Variables)
${variables}

### INSTRUCTIONS
1. Use \`test.describe\` for the feature.
2. Use \`test\` blocks for each Use Case.
3. **CRITICAL**: Use the custom \`sentinel\` helper for interactions to ensure stability.
   - Import it: \`import { sentinel } from '../../lib/sentinel-utils';\` (Adjust path as needed, typically 2 levels up).
   - Instead of \`await page.click(...)\`, use \`await sentinel.click(page.locator(...))\`.
   - Instead of \`await page.fill(...)\`, use \`await sentinel.fill(page.locator(...), "value")\`.
4. Use \`page.getByRole\`, \`page.getByLabel\`, \`page.getByTestId\` to create locators.
5. If an API call is implied (variables.md), mock it using \`page.route\` if needed.
6. Output ONLY the TypeScript code. No markdown fences.
7. Import basics: \`import { test, expect } from '@playwright/test';\`

### OUTPUT CODE
`;

    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 600000); // 10 min timeout

        // console.log(`[${node.name}] 📡 Requesting...`);
        const res = await fetch(node.url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: node.model,
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.1,
                max_tokens: 4000
            }),
            signal: controller.signal as any
        });

        clearTimeout(timeout);

        if (!res.ok) throw new Error(`Node error: ${res.status}`);

        const json = await res.json() as any;
        let code = json.choices[0].message.content || '';

        // Cleaner
        code = code.replace(/```typescript/g, '').replace(/```/g, '').trim();

        // Ensure imports are correct if LLM messes up relative path
        if (!code.includes("import { sentinel }")) {
            code = `import { sentinel } from '../../lib/sentinel-utils';\n` + code;
        }

        fs.mkdirSync(path.dirname(outputPath), { recursive: true });
        fs.writeFileSync(outputPath, code);
        return true;

    } catch (e) {
        console.error(`[${node.name}] ❌ Failed: ${outputPath}`, e.message);
        return false;
    }
}

// ===========================================
// PARALLEL DISPATCHER
// ===========================================

async function main() {
    const args = process.argv.slice(2);
    const target = args[0]; // "auth/login" or "--all"

    let tasks: { spec: string, vars: string, out: string }[] = [];

    // 1. Gather Tasks
    if (!target || target === '--all') {
        function scan(dir: string) {
            for (const f of fs.readdirSync(dir)) {
                const full = path.join(dir, f);
                if (fs.statSync(full).isDirectory()) scan(full);
                else if (f === 'use-cases.md') {
                    const relDir = path.dirname(path.relative(SPECS_DIR, full));
                    tasks.push({
                        spec: full,
                        vars: path.join(path.dirname(full), 'variables.md'),
                        out: path.join(TESTS_DIR, relDir, 'spec.ts')
                    });
                }
            }
        }
        scan(SPECS_DIR);
    } else {
        tasks.push({
            spec: path.join(SPECS_DIR, target, 'use-cases.md'),
            vars: path.join(SPECS_DIR, target, 'variables.md'),
            out: path.join(TESTS_DIR, target, 'spec.ts')
        });
    }

    console.log(`🚀 Starting Sentinel Factory with ${NODES.length} nodes.`);
    console.log(`📋 Found ${tasks.length} specs to process.`);

    // 2. Worker Loop
    let taskIndex = 0;

    async function worker(node: typeof NODES[0]) {
        while (taskIndex < tasks.length) {
            const myTaskIndex = taskIndex++; // Claim task
            if (myTaskIndex >= tasks.length) break; // Race condition check

            const task = tasks[myTaskIndex];

            // Skip if already exists (Incremental Build)
            if (fs.existsSync(task.out)) {
                // console.log(`[${node.name}] ⏭️  Skipping ${path.basename(path.dirname(task.spec))} (Exists)`);
                continue;
            }

            console.log(`[${node.name}] Starting ${path.basename(path.dirname(task.spec))} (${myTaskIndex + 1}/${tasks.length})`);

            const start = Date.now();
            const success = await generateTest(node, task.spec, task.vars, task.out);
            const duration = ((Date.now() - start) / 1000).toFixed(1);

            if (success) {
                console.log(`[${node.name}] ✅ Finished ${path.basename(path.dirname(task.spec))} in ${duration}s`);
            } else {
                console.log(`[${node.name}] ⚠️ Failed ${path.basename(path.dirname(task.spec))}`);
            }
        }
    }

    // 3. Launch Workers
    await Promise.all(NODES.map(node => worker(node)));
    console.log(`🏁 All tasks completed.`);
}

main();
