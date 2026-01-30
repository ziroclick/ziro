import * as fs from 'fs';
import * as path from 'path';

const PROJ_ROOT = process.cwd();
const SRC_DIR = path.resolve(PROJ_ROOT, 'apps/admin/src/routes');
const SPEC_DIR = path.resolve(PROJ_ROOT, 'specs/admin');
const DOCS_DIR = path.resolve(PROJ_ROOT, 'docs');
const PROJECT_DIR = path.resolve(PROJ_ROOT, '.project');

// Distributed Nodes
const NODES = [
    { name: 'Mac Mini', url: 'http://192.168.31.48:1234/v1/chat/completions', model: 'qwen/qwen3-vl-8b' },
    { name: 'MacBook Air', url: 'http://192.168.31.76:1234/v1/chat/completions', model: 'qwen/qwen3-vl-8b' }
];

// Ensure spec dir exists
if (!fs.existsSync(SPEC_DIR)) fs.mkdirSync(SPEC_DIR, { recursive: true });

// ============================================================
// PROGRESS TRACKING
// ============================================================

const stats = {
    total: 0,
    completed: 0,
    failed: 0,
    skipped: 0,
    startTime: Date.now(),
};

function formatETA(): string {
    if (stats.completed === 0) return '...';
    const elapsed = Date.now() - stats.startTime;
    const avgPerItem = elapsed / stats.completed;
    const remaining = stats.total - stats.completed - stats.skipped;
    const etaMs = remaining * avgPerItem;
    const minutes = Math.floor(etaMs / 60000);
    const seconds = Math.floor((etaMs % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
}

function logProgress(msg: string) {
    const pct = Math.round(((stats.completed + stats.skipped) / stats.total) * 100);
    const bar = '█'.repeat(Math.floor(pct / 5)) + '░'.repeat(20 - Math.floor(pct / 5));
    process.stdout.write(`\r[${bar}] ${pct}% | ${msg.padEnd(50)} | ETA: ${formatETA()}`);
}

// ============================================================
// DOCUMENTATION CONTEXT
// ============================================================

function loadDocContext(): string {
    let context = '';

    const featureMatrix = path.join(DOCS_DIR, 'FEATURE_MATRIX.md');
    if (fs.existsSync(featureMatrix)) {
        const content = fs.readFileSync(featureMatrix, 'utf-8');
        const summaryMatch = content.match(/## Resumen Ejecutivo[\s\S]*$/);
        const backendMatch = content.match(/## 1\. BACKEND[\s\S]*?(?=## 2\.|$)/);
        const adminMatch = content.match(/## 2\. FRONTEND - Admin[\s\S]*?(?=## 3\.|$)/);

        context += `
## PROJECT STATUS (FEATURE_MATRIX.md)
${summaryMatch ? summaryMatch[0].slice(0, 1200) : ''}

## BACKEND
${backendMatch ? backendMatch[0].slice(0, 1500) : ''}

## ADMIN UI
${adminMatch ? adminMatch[0].slice(0, 1200) : ''}
`;
    }

    const state = path.join(PROJECT_DIR, 'STATE.md');
    if (fs.existsSync(state)) {
        context += `\n## STATE\n${fs.readFileSync(state, 'utf-8').slice(0, 800)}\n`;
    }

    return context;
}

const DOC_CONTEXT = loadDocContext();

// ============================================================
// DYNAMIC MODULE STATUS (parsed from FEATURE_MATRIX)
// ============================================================

function buildStatusMap(): Record<string, { status: string; notes: string }> {
    const map: Record<string, { status: string; notes: string }> = {};
    const featureMatrix = path.join(DOCS_DIR, 'FEATURE_MATRIX.md');

    if (!fs.existsSync(featureMatrix)) return map;

    const content = fs.readFileSync(featureMatrix, 'utf-8');

    // Parse table rows: | Feature | Status | File | Notes |
    const tableRows = content.match(/\|[^|]+\|[^|]*[✅🔶❌][^|]*\|[^|]*\|[^|]*\|/g) || [];

    for (const row of tableRows) {
        const cols = row.split('|').filter(Boolean);
        if (cols.length >= 4) {
            const feature = cols[0].trim().toLowerCase();
            const status = cols[1].trim();
            const notes = cols[3].trim();

            // Extract key module names
            const keywords = ['posts', 'pages', 'media', 'comments', 'categories', 'tags',
                'users', 'settings', 'auth', 'login', 'signup', 'social',
                'forms', 'events', 'catalog', 'properties', 'platform',
                'i18n', 'onboarding', 'analytics', 'seo', 'billing', 'whatsapp'];

            for (const kw of keywords) {
                if (feature.includes(kw) && !map[kw]) {
                    map[kw] = { status, notes: notes.slice(0, 50) };
                }
            }
        }
    }

    // Fallback defaults
    const defaults: Record<string, { status: string; notes: string }> = {
        'posts': { status: '✅ 95%', notes: 'CRUD + TipTap Editor' },
        'pages': { status: '✅ 95%', notes: 'CRUD + hierarchy' },
        'media': { status: '🔶 80%', notes: 'Upload exists, needs R2' },
        'social': { status: '✅ 98%', notes: 'Bluesky, Twitter, LinkedIn' },
        'forms': { status: '✅ 100%', notes: 'Builder + submissions' },
        'settings': { status: '✅ 95%', notes: 'Billing, team, security' },
        'auth': { status: '✅ 100%', notes: 'JWT + refresh' },
    };

    return { ...defaults, ...map };
}

const STATUS_MAP = buildStatusMap();
console.log(`📊 Loaded ${Object.keys(STATUS_MAP).length} module statuses\n`);

function getModuleStatus(pagePath: string): { status: string; notes: string } {
    const lowPath = pagePath.toLowerCase();
    for (const [key, value] of Object.entries(STATUS_MAP)) {
        if (lowPath.includes(key)) return value;
    }
    return { status: '❓ Unknown', notes: '' };
}

// ============================================================
// PROMPTS
// ============================================================

function getPrompts(pagePath: string) {
    const ms = getModuleStatus(pagePath);

    return {
        spec: `You are documenting ZIRO CMS (Cloudflare WordPress alternative).

## MODULE: ${pagePath} [${ms.status}]
${ms.notes}

${DOC_CONTEXT.slice(0, 1800)}

## OUTPUT (Markdown)
# [Page Title] Golden Spec

## Visual Requirements
- [x] Layout: (from code)
- [x] Components: (actual components)
- [x] Styling: (glassmorphism, colors)

## Functional Requirements
- [x] Interactions: (click handlers)
- [x] Data: (stores, API calls)
- [x] States: (loading, error, empty)

## Module Status Compliance
- Current: ${ms.status}
- Implemented: (from code)
- Missing: (vs FEATURE_MATRIX)
`,
        useCases: `You are a Product Manager for ZIRO CMS.

## MODULE: ${pagePath} [${ms.status}]

${DOC_CONTEXT.slice(0, 1200)}

## OUTPUT (Markdown)
# [Page Title] Use Cases

## Use Case 1: [Primary Action]
**As a** [role from auth]
**I want** [action from code]
**So that** [business value]

### Acceptance Criteria
- [ ] Given X, when Y, then Z
- [ ] Error: [actual handling]
- [ ] Edge: [conditional logic]

## Error States
- Network/Validation/Auth handling
`,
        variables: `You are auditing frontend-backend alignment for ZIRO CMS.

## MODULE: ${pagePath} [${ms.status}]

${DOC_CONTEXT.slice(0, 1200)}

## OUTPUT (Markdown)
# [Page Title] Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|

## Stores
- \`storeName\` - purpose

## Env Vars
- \`VAR\` - purpose
`
    };
}

// ============================================================
// CORE FUNCTIONS (with retry logic)
// ============================================================

interface GenerateTask {
    filePath: string;
    relativePath: string;
    specDir: string;
}

async function generateFile(
    task: GenerateTask,
    promptType: 'spec' | 'useCases' | 'variables',
    outputFileName: string,
    nodeUrl: string,
    retries = 2
): Promise<boolean> {
    const outputPath = path.join(task.specDir, outputFileName);

    if (fs.existsSync(outputPath)) {
        stats.skipped++;
        return true;
    }

    const code = fs.readFileSync(task.filePath, 'utf-8');
    const prompts = getPrompts(task.relativePath);
    const prompt = prompts[promptType] + `\n\nCODE:\n\`\`\`svelte\n${code.slice(0, 4500)}\n\`\`\``;

    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 150000);

            const res = await fetch(nodeUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: 'qwen/qwen3-vl-8b',
                    messages: [{ role: 'user', content: prompt }],
                    temperature: 0.12,
                    max_tokens: 2200
                }),
                signal: controller.signal
            });

            clearTimeout(timeout);

            if (!res.ok) {
                if (attempt < retries) continue;
                throw new Error(`${res.status}`);
            }

            const json = await res.json() as any;
            let content = json.choices[0].message.content;
            content = content.replace(/<think>[\s\S]*?<\/think>/g, '').trim();

            fs.writeFileSync(outputPath, content);
            stats.completed++;
            logProgress(`✅ ${task.relativePath}/${outputFileName}`);
            return true;

        } catch (e) {
            if (attempt === retries) {
                stats.failed++;
                logProgress(`❌ ${task.relativePath}/${outputFileName}`);
                return false;
            }
            // Wait before retry
            await new Promise(r => setTimeout(r, 2000));
        }
    }
    return false;
}

async function generateAllForPage(task: GenerateTask, nodeUrl: string) {
    if (!fs.existsSync(task.specDir)) {
        fs.mkdirSync(task.specDir, { recursive: true });
    }

    await generateFile(task, 'spec', 'spec.md', nodeUrl);
    await generateFile(task, 'useCases', 'use-cases.md', nodeUrl);
    await generateFile(task, 'variables', 'variables.md', nodeUrl);
}

// ============================================================
// FILE COLLECTION
// ============================================================

const fileQueue: GenerateTask[] = [];

function collectFiles(dir: string) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            collectFiles(fullPath);
        } else if (file === '+page.svelte') {
            const relativePath = path.relative(SRC_DIR, path.dirname(fullPath));
            fileQueue.push({
                filePath: fullPath,
                relativePath: relativePath || 'root',
                specDir: path.join(SPEC_DIR, relativePath)
            });
        }
    }
}

// ============================================================
// WORKER POOL
// ============================================================

async function checkNode(node: typeof NODES[0]): Promise<boolean> {
    try {
        const controller = new AbortController();
        setTimeout(() => controller.abort(), 3000);
        const res = await fetch(node.url.replace('/chat/completions', '/models'), {
            signal: controller.signal
        });
        return res.ok;
    } catch {
        return false;
    }
}

async function startWorker(node: typeof NODES[0]) {
    console.log(`\n🚀 Worker: ${node.name}`);
    while (fileQueue.length > 0) {
        const task = fileQueue.shift();
        if (!task) break;
        await generateAllForPage(task, node.url);
    }
    console.log(`\n🏁 Done: ${node.name}`);
}

// ============================================================
// MAIN
// ============================================================

async function main() {
    const args = process.argv.slice(2);
    const dryRun = args.includes('--dry-run');
    const forceRegen = args.includes('--force');
    const pageFilter = args.find(a => a.startsWith('--page='))?.split('=')[1];

    console.log('╔══════════════════════════════════════════════════════╗');
    console.log('║  🛡️  Ziro Sentinel - Spec Generator v4.0 (Optimized)  ║');
    console.log('╚══════════════════════════════════════════════════════╝\n');

    // Check nodes
    const activeNodes = [];
    for (const node of NODES) {
        const ok = await checkNode(node);
        console.log(`${ok ? '✅' : '❌'} ${node.name}: ${ok ? 'ONLINE' : 'OFFLINE'}`);
        if (ok) activeNodes.push(node);
    }

    if (activeNodes.length === 0) {
        console.error('\n❌ No LLM nodes available.');
        process.exit(1);
    }

    // Collect files
    console.log('\n📂 Scanning routes...');
    collectFiles(SRC_DIR);

    if (pageFilter) {
        const filtered = fileQueue.filter(t => t.relativePath.includes(pageFilter));
        fileQueue.length = 0;
        fileQueue.push(...filtered);
        console.log(`🔍 Filtered: ${fileQueue.length} pages matching "${pageFilter}"`);
    }

    stats.total = fileQueue.length * 3; // 3 files per page
    console.log(`📊 ${fileQueue.length} pages × 3 files = ${stats.total} total\n`);

    if (dryRun) {
        console.log('🔵 DRY RUN:\n');
        for (const task of fileQueue) {
            const ms = getModuleStatus(task.relativePath);
            console.log(`  ${task.relativePath}/ [${ms.status}]`);
        }
        return;
    }

    if (forceRegen) {
        console.log('⚠️  FORCE: Deleting existing specs...\n');
        for (const task of fileQueue) {
            for (const f of ['spec.md', 'use-cases.md', 'variables.md']) {
                const p = path.join(task.specDir, f);
                if (fs.existsSync(p)) fs.unlinkSync(p);
            }
        }
    }

    stats.startTime = Date.now();
    console.log('🔥 Starting parallel workers...\n');
    await Promise.all(activeNodes.map(node => startWorker(node)));

    // Final summary
    const elapsed = Math.round((Date.now() - stats.startTime) / 1000);
    console.log(`\n
╔══════════════════════════════════════════════════════╗
║                    BENCHMARK COMPLETE                 ║
╠══════════════════════════════════════════════════════╣
║  ✅ Generated: ${String(stats.completed).padStart(4)}                                  ║
║  ⏭️  Skipped:   ${String(stats.skipped).padStart(4)}                                  ║
║  ❌ Failed:    ${String(stats.failed).padStart(4)}                                  ║
║  ⏱️  Time:      ${String(elapsed).padStart(4)}s                                  ║
╚══════════════════════════════════════════════════════╝
`);
}

main();
