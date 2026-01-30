import * as fs from 'fs';
import * as path from 'path';

// Configuration for Distributed LLM Nodes
const NODES = [
    { name: 'Mac Mini M4', url: 'http://192.168.31.48:1234/v1/chat/completions', model: 'qwen/qwen3-vl-8b', active: true },
    { name: 'MacBook Air M4', url: 'http://192.168.31.76:1234/v1/chat/completions', model: 'qwen/qwen3-vl-8b', active: true }
];

const PROJ_ROOT = process.cwd();
const SPEC_DIR = path.join(PROJ_ROOT, 'specs/admin');

// ============================================================
// INTELLIGENT SPEC MAPPING
// ============================================================

/**
 * Auto-resolve spec path from screenshot filename
 * Supports multiple naming conventions:
 * 
 * - posts_new.png          → specs/admin/posts/new/spec.md
 * - settings__billing.png  → specs/admin/settings/billing/spec.md
 * - (auth)_login.png       → specs/admin/(auth)/login/spec.md
 * - desktop__posts.png     → specs/admin/posts/spec.md (platform prefix)
 * - 01_login_success.png   → specs/admin/(auth)/login/spec.md (legacy numbered)
 */
function resolveSpecPath(screenshotName: string): string | null {
    // Remove extension
    let baseName = screenshotName.replace(/\.(png|jpg|jpeg|webp)$/i, '');

    // Remove common prefixes (platform, numbered, etc.)
    baseName = baseName
        .replace(/^(desktop|mobile|tablet)__/i, '')  // Platform prefix
        .replace(/^\d+_/, '')                         // Numbered prefix (01_, 02_)
        .replace(/_success$|_error$|_loading$/i, '') // State suffixes
        .replace(/_state$/i, '');                    // State suffix

    // Convert separators to path
    // posts__new → posts/new
    // posts_new → posts/new
    let routePath = baseName
        .replace(/__/g, '/')  // Double underscore = explicit path separator
        .replace(/_/g, '/');  // Single underscore = path separator

    // Handle special cases
    const specialMappings: Record<string, string> = {
        'login': '(auth)/login',
        'signup': '(auth)/signup',
        'dashboard': '',           // Root = dashboard
        'root': '',
        'editor': 'posts/new',
        'welcome/page': 'welcome',
    };

    if (specialMappings[routePath] !== undefined) {
        routePath = specialMappings[routePath];
    }

    // Build spec path
    const specPath = routePath
        ? path.join(SPEC_DIR, routePath, 'spec.md')
        : path.join(SPEC_DIR, 'spec.md');

    // Check if spec exists
    if (fs.existsSync(specPath)) {
        return specPath;
    }

    // Try alternative paths
    const alternatives = [
        path.join(SPEC_DIR, routePath, 'spec.md'),
        path.join(SPEC_DIR, routePath.replace(/\//g, '_'), 'spec.md'),
        path.join(SPEC_DIR, baseName, 'spec.md'),
    ];

    for (const alt of alternatives) {
        if (fs.existsSync(alt)) {
            return alt;
        }
    }

    // Fuzzy match: find best matching spec directory
    const allSpecs = findAllSpecs(SPEC_DIR);
    const keywords = routePath.split('/').filter(Boolean);

    for (const spec of allSpecs) {
        const specLower = spec.toLowerCase();
        if (keywords.every(k => specLower.includes(k.toLowerCase()))) {
            return spec;
        }
    }

    return null;
}

/**
 * Find all spec.md files recursively
 */
function findAllSpecs(dir: string): string[] {
    const specs: string[] = [];

    function walk(d: string) {
        if (!fs.existsSync(d)) return;
        const files = fs.readdirSync(d);
        for (const f of files) {
            const fullPath = path.join(d, f);
            if (fs.statSync(fullPath).isDirectory()) {
                walk(fullPath);
            } else if (f === 'spec.md') {
                specs.push(fullPath);
            }
        }
    }

    walk(dir);
    return specs;
}

/**
 * Load all 3 spec files for a page (spec.md, use-cases.md, variables.md)
 */
function loadFullSpec(screenshotName: string): { spec: string; useCases: string; variables: string } | null {
    const specPath = resolveSpecPath(screenshotName);
    if (!specPath) return null;

    const dir = path.dirname(specPath);
    const result = { spec: '', useCases: '', variables: '' };

    if (fs.existsSync(specPath)) {
        result.spec = fs.readFileSync(specPath, 'utf-8');
    }

    const useCasesPath = path.join(dir, 'use-cases.md');
    if (fs.existsSync(useCasesPath)) {
        result.useCases = fs.readFileSync(useCasesPath, 'utf-8');
    }

    const variablesPath = path.join(dir, 'variables.md');
    if (fs.existsSync(variablesPath)) {
        result.variables = fs.readFileSync(variablesPath, 'utf-8');
    }

    return result;
}

// ============================================================
// LLM NODE MANAGEMENT
// ============================================================

async function checkNodeAvailability(node: typeof NODES[0]) {
    try {
        const controller = new AbortController();
        setTimeout(() => controller.abort(), 2000);
        const healthUrl = node.url.replace('/chat/completions', '/models');
        const res = await fetch(healthUrl, { signal: controller.signal as any });
        return res.ok;
    } catch {
        return false;
    }
}

let nodeIndex = 0;
async function getAvailableNode() {
    const activeNodes = [];
    for (const node of NODES) {
        if (await checkNodeAvailability(node)) {
            activeNodes.push(node);
        }
    }

    if (activeNodes.length === 0) return null;

    const node = activeNodes[nodeIndex % activeNodes.length];
    nodeIndex++;
    return node;
}

// ============================================================
// ANALYSIS FUNCTIONS
// ============================================================

export async function analyzeImage(imagePath: string, imageName: string, specificNode?: any) {
    let node = specificNode;
    if (!node) node = await getAvailableNode();

    if (!node) {
        console.error(`❌ No LLM nodes available for ${imageName}`);
        return null;
    }

    console.log(`🔍 Analyzing ${imageName} on [${node.name}]...`);

    // Auto-resolve spec path
    const specPath = resolveSpecPath(imageName);
    const fullSpec = loadFullSpec(imageName);

    let goldenSpec = '';
    if (fullSpec) {
        const relativePath = specPath ? path.relative(PROJ_ROOT, specPath) : 'unknown';
        console.log(`📜 Loaded Golden Spec: ${relativePath}`);

        goldenSpec = `
## ⭐️ GOLDEN SPECIFICATION (TRUTH) ⭐️
Compare the screenshot against these requirements. Any deviation is a FAILURE.

### Visual & Functional Requirements
${fullSpec.spec.slice(0, 2000)}

### Expected Use Cases
${fullSpec.useCases.slice(0, 1500)}

### Required Variables/Endpoints
${fullSpec.variables.slice(0, 1000)}
`;
    } else {
        console.log(`⚠️  No spec found for ${imageName} - running generic audit`);
    }

    const base64Image = fs.readFileSync(imagePath).toString('base64');
    const dataUrl = `data:image/png;base64,${base64Image}`;

    const prompt = `
You are a Senior UI/UX Auditor. Analyze this screenshot of the Ziro CMS (${imageName}).

${goldenSpec}

Focus on:
1. **Visual Hierarchy**: clear headers, readable fonts.
2. **Contrast**: Identify any text that is hard to read.
3. **Layout**: Alignment issues, padding inconsistencies.
4. **Spec Compliance**: Does it match the Golden Spec? (if provided)
5. **Functionality**: Are expected buttons/forms visible?

Return a JSON object:
{
  "page": "${imageName}",
  "specFound": ${!!fullSpec},
  "score": 1-10,
  "compliance": {
    "visual": true/false,
    "functional": true/false,
    "accessibility": true/false
  },
  "issues": ["list of issues found"],
  "suggestions": ["list of improvement suggestions"]
}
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
                max_tokens: 800
            })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const json = await response.json() as any;
        return json.choices[0].message.content;

    } catch (error) {
        console.error(`❌ Failed to analyze ${imageName} on ${node.name}:`, error);
        return null;
    }
}

// ============================================================
// AUDIT RUNNER
// ============================================================

export async function runAudit(screenshotDir?: string) {
    const dir = screenshotDir || path.resolve(PROJ_ROOT, 'reports/audit/screenshots');
    const reportPath = path.resolve(PROJ_ROOT, 'reports/audit/AUDIT_REPORT.md');

    if (!fs.existsSync(dir)) {
        console.error(`No screenshots found at ${dir}`);
        console.error("Run tests first: npx playwright test tests/generated/screenshots.spec.ts");
        return;
    }

    const screenshots = fs.readdirSync(dir).filter(f => /\.(png|jpg|jpeg|webp)$/i.test(f));
    console.log(`📸 Found ${screenshots.length} screenshots to analyze`);

    let reportContent = `# 🕵️‍♂️ AI Visual Audit Report

Generated: ${new Date().toISOString()}
Screenshots analyzed: ${screenshots.length}

---

`;

    const results: { file: string; specFound: boolean; score: number }[] = [];

    for (const file of screenshots) {
        const filePath = path.join(dir, file);
        const analysis = await analyzeImage(filePath, file);

        if (analysis) {
            try {
                const parsed = JSON.parse(analysis.replace(/```json?/g, '').replace(/```/g, '').trim());
                results.push({
                    file,
                    specFound: parsed.specFound || false,
                    score: parsed.score || 0
                });
            } catch {
                results.push({ file, specFound: false, score: 0 });
            }

            reportContent += `## ${file}\n\n\`\`\`json\n${analysis}\n\`\`\`\n\n---\n\n`;
        }
    }

    // Summary section
    const avgScore = results.reduce((sum, r) => sum + r.score, 0) / results.length || 0;
    const withSpecs = results.filter(r => r.specFound).length;

    const summary = `## 📊 Summary

| Metric | Value |
|--------|-------|
| Total Screenshots | ${results.length} |
| With Matching Spec | ${withSpecs} (${Math.round(withSpecs / results.length * 100)}%) |
| Average Score | ${avgScore.toFixed(1)}/10 |

### Coverage
${results.map(r => `- ${r.specFound ? '✅' : '⚠️'} ${r.file}: ${r.score}/10`).join('\n')}

---

`;

    reportContent = reportContent.replace('---\n\n## ', summary + '\n## ');

    fs.writeFileSync(reportPath, reportContent);
    console.log(`\n📊 Audit Report saved to: ${reportPath}`);
    console.log(`   Avg Score: ${avgScore.toFixed(1)}/10 | Coverage: ${withSpecs}/${results.length}`);
}

// ============================================================
// CLI
// ============================================================

if (import.meta.url === `file://${process.argv[1]}`) {
    const args = process.argv.slice(2);

    if (args[0] === '--test-mapping') {
        // Test the mapping function
        const testNames = [
            'posts_new.png',
            'settings__billing.png',
            '01_login_success.png',
            'dashboard.png',
            'desktop__posts.png',
            'tools_social_history.png',
        ];

        console.log('🧪 Testing spec path resolution:\n');
        for (const name of testNames) {
            const resolved = resolveSpecPath(name);
            console.log(`  ${name}`);
            console.log(`    → ${resolved ? path.relative(PROJ_ROOT, resolved) : '❌ Not found'}\n`);
        }
    } else {
        runAudit(args[0]);
    }
}
