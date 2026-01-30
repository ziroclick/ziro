import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { analyzeImage } from './audit-visual.js';
import { attemptSelfHeal } from './sentinel/self-healer.js';


interface Job {
    id: string;
    type: 'visual' | 'code' | 'fix' | 'report';
    target: string;
    fileType?: 'route' | 'component' | 'util' | 'test' | 'other';
    status: 'pending' | 'processing' | 'completed' | 'failed';
    context?: any;
    result?: any;
}

interface AuditIssue {
    severity: 'HIGH' | 'MEDIUM' | 'LOW';
    category: 'SECURITY' | 'LOGIC' | 'PERFORMANCE' | 'ACCESSIBILITY' | 'STYLE';
    location: string;
    description: string;
    suggestion: string;
}

interface AuditResult {
    file: string;
    issues: AuditIssue[];
    summary: string;
}

const QUEUE_FILE = path.resolve(process.cwd(), 'reports/audit/queue.json');
const STATE_FILE = path.resolve(process.cwd(), 'reports/audit/audit-state.json');
const TEST_RESULTS_FILE = path.resolve(process.cwd(), 'test-results/results.json');
const LOG_FILE = path.resolve(process.cwd(), 'reports/audit/CONTINUOUS_LOG.md');
const BUGS_FILE = path.resolve(process.cwd(), 'reports/audit/BUGS.md');

// LLM Nodes
const NODES = [
    { name: 'Mac Mini M4', url: 'http://192.168.31.48:1234/v1/chat/completions', model: 'qwen/qwen3-vl-8b', active: true },
    { name: 'MacBook Air M4', url: 'http://192.168.31.76:1234/v1/chat/completions', model: 'qwen/qwen3-vl-8b', active: true }
];

// --- Prompts ---
const PROMPTS = {
    route: `You are a Senior Backend Security Engineer. Audit this API Route.
    Focus exclusively on:
    1. **Security**: SQL Injection, IDOR, Auth Bypass, Unvalidated Inputs.
    2. **Reliability**: Race conditions, improper error handling, missing transactions.
    
    Return strict JSON (no markdown):
    {
      "summary": "Brief analysis",
      "issues": [
        { "severity": "HIGH"|"MEDIUM"|"LOW", "category": "SECURITY"|"LOGIC", "location": "line #", "description": "...", "suggestion": "..." }
      ]
    }`,

    component: `You are a Senior Frontend Engineer. Audit this UI Component.
    Focus on:
    1. **Performance**: Unnecessary re-renders, heavy computations.
    2. **Accessibility**: Missing ARIA, keyboard nav, contrast (if evident in code).
    3. **State**: Prop drilling, improper effect dependencies.
    
    Return strict JSON (no markdown):
    {
      "summary": "Brief analysis",
      "issues": [
        { "severity": "HIGH"|"MEDIUM"|"LOW", "category": "PERFORMANCE"|"ACCESSIBILITY"|"LOGIC", "location": "line #", "description": "...", "suggestion": "..." }
      ]
    }`,

    util: `You are a TypeScript Core Engineer. Audit this Utility/Lib file.
    Focus on:
    1. **Type Safety**: usage of 'any', loose types.
    2. **Edge Cases**: Empty inputs, undefined states.
    3. **Performance**: Inefficient algorithms.
    
    Return strict JSON (no markdown):
    {
      "summary": "Brief analysis",
      "issues": [
        { "severity": "HIGH"|"MEDIUM"|"LOW", "category": "LOGIC"|"PERFORMANCE"|"STYLE", "location": "line #", "description": "...", "suggestion": "..." }
      ]
    }`,

    other: `You are a Senior Software Engineer. Audit this code for general logic, security, and best practices.
    Return strict JSON (no markdown):
    {
      "summary": "Brief analysis",
      "issues": [
        { "severity": "HIGH"|"MEDIUM"|"LOW", "category": "LOGIC", "location": "line #", "description": "...", "suggestion": "..." }
      ]
    }`,

    fix: `You are a Senior QA/Test Engineer. Analyze this Test Failure and suggest a FIX.
    You will be provided with:
    1. The Test Code (source of the test).
    2. The Error & Stack Trace.
    3. The Source Code being tested (if available).
    4. A Screenshot of the failure (if available).
    
    Return strict JSON (no markdown):
    {
      "summary": "Analysis of why it failed",
      "issues": [
        { "severity": "HIGH", "category": "BUG_FIX", "location": "file:line", "description": "Explanation of the root cause", "suggestion": "Code patch or specific instructions to fix" }
      ]
    }`,

    report: `You are a Product Manager & QA Lead.Review these individual screen audits and compile a Master Todo List.
    You will be provided with a JSON array of individual screen analysis results.
    
    Return strict JSON(no markdown):
{
    "flow_name": "User Journey Analysis",
        "summary": "Executive summary of the UX/UI state",
            "screens": [
                {
                    "screen_name": "Login Page",
                    "tasks": ["Fix contrast on button", "Align footer"]
                }
            ],
                "next_steps": ["Prioritize accessibility fixes", "Review mobile layout"]
} `
};

// --- Helpers ---

function calculateFileHash(filePath: string): string {
    const fileBuffer = fs.readFileSync(filePath);
    const hashSum = crypto.createHash('sha256');
    hashSum.update(fileBuffer);
    return hashSum.digest('hex');
}

function detectFileType(filePath: string): 'route' | 'component' | 'util' | 'other' {
    if (filePath.includes('/routes/')) return 'route';
    if (filePath.includes('/components/') || filePath.endsWith('.svelte')) return 'component';
    if (filePath.includes('/lib/') || filePath.includes('/utils/')) return 'util';
    return 'other';
}

function loadState(): Record<string, string> {
    if (!fs.existsSync(STATE_FILE)) return {};
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf-8'));
}

function saveState(state: Record<string, string>) {
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

function loadQueue(): Job[] {
    if (!fs.existsSync(QUEUE_FILE)) return [];
    return JSON.parse(fs.readFileSync(QUEUE_FILE, 'utf-8'));
}

function saveQueue(queue: Job[]) {
    fs.writeFileSync(QUEUE_FILE, JSON.stringify(queue, null, 2));
}

async function checkNodeAvailability(node: any) {
    try {
        const controller = new AbortController();
        setTimeout(() => controller.abort(), 2000);
        const healthUrl = node.url.replace('/chat/completions', '/models');
        const res = await fetch(healthUrl, { signal: controller.signal as any });
        return res.ok;
    } catch (e) {
        return false;
    }
}

// --- Logic ---

function logResult(job: Job, result: AuditResult | any) {
    const timestamp = new Date().toISOString();

    // 1. Raw Log
    let entry = `\n##[${timestamp}] ${job.type.toUpperCase()}: ${path.basename(job.target)} \n`;
    if (job.type === 'code' && result.issues) {
        entry += `** Summary:** ${result.summary} \n\n`;
        result.issues.forEach((issue: AuditIssue) => {
            entry += `- [${issue.severity}] ** ${issue.category}**: ${issue.description} (at ${issue.location}) \n`;
        });
    } else {
        entry += `\n\`\`\`json\n${JSON.stringify(result, null, 2)}\n\`\`\`\n`;
    }
    entry += `\n---\n`;
    fs.appendFileSync(LOG_FILE, entry);

    // 2. Critical Bug Log
    if (job.type === 'code' && result.issues) {
        const criticals = result.issues.filter((i: AuditIssue) => i.severity === 'HIGH');
        if (criticals.length > 0) {
            let bugEntry = `\n## [${timestamp}] 🚨 ${path.basename(job.target)}\n`;
            criticals.forEach((issue: AuditIssue) => {
                bugEntry += `### ${issue.category}: ${issue.description}\n`;
                bugEntry += `- **Location:** ${issue.location}\n`;
                bugEntry += `- **Suggestion:** ${issue.suggestion}\n\n`;
            });
            fs.appendFileSync(BUGS_FILE, bugEntry);
            console.log(`🚨 CRITICAL BUGS LOGGED for ${path.basename(job.target)}`);
        }
    }

    console.log(`✅ Job ${job.id} completed.`);
}

async function analyzeCode(job: Job, node: any): Promise<AuditResult | null> {
    const filePath = job.target;
    const fileType = job.fileType || detectFileType(filePath); // Use job.fileType if set (e.g. 'fix') or detect
    const promptType = job.type === 'fix' ? 'fix' : fileType;

    console.log(`🧠 Analyzing [${promptType}] ${path.basename(filePath)} on [${node.name}]...`);

    let code = '';
    try {
        if (fs.existsSync(filePath)) {
            code = fs.readFileSync(filePath, 'utf-8');
        }
    } catch (e) {
        console.warn(`Could not read file ${filePath}`);
    }

    let prompt = PROMPTS[promptType as keyof typeof PROMPTS];

    if (job.type === 'fix' && job.context) {
        prompt += `\n\nFAILED TEST FILE: ${filePath}`;
        prompt += `\n\nERROR MESSAGE: ${job.context.error}`;
        prompt += `\n\nSTACK TRACE:\n${job.context.stack}`;

        if (code) {
            prompt += `\n\nTEST CODE:\n\`\`\`typescript\n${code.slice(0, 5000)}\n\`\`\``;
        }
    } else {
        prompt += `\n\nCode:\n\`\`\`typescript\n${code.slice(0, 8000)}\n\`\`\``;
    }

    try {
        const response = await fetch(node.url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: node.model,
                messages: [{
                    role: 'user',
                    content: (job.type === 'fix' && job.context?.attachments?.length > 0 && fs.existsSync(job.context.attachments[0].path))
                        ? [
                            { type: 'text', text: prompt },
                            { type: 'image_url', image_url: { url: `data:image/png;base64,${fs.readFileSync(job.context.attachments[0].path).toString('base64')}` } }
                        ]
                        : prompt
                }],
                temperature: 0.1, // Low temp for structured output
                max_tokens: 1000
            })
        });

        if (!response.ok) throw new Error(`API Error: ${response.status}`);
        const json = await response.json() as any;
        let content = json.choices[0].message.content;

        // Cleanup markdown code blocks if present
        content = content.replace(/```json/g, '').replace(/```/g, '').trim();

        return JSON.parse(content);
    } catch (error) {
        console.error(`❌ Code analysis failed for ${filePath}:`, error);
        return null; // Don't retry indefinitely for parsing errors
    }
}

async function refillQueue() {
    const queue = loadQueue();
    if (queue.some(j => j.status === 'pending')) return;

    console.log('🔄 Checking for modified files...');
    const state = loadState();
    let added = 0;

    const WATCH_DIRS = [
        path.resolve(process.cwd(), 'packages/api/src/routes'),
        path.resolve(process.cwd(), 'apps/admin/src/routes'),
        path.resolve(process.cwd(), 'apps/admin/src/lib/components')
    ];

    for (const dir of WATCH_DIRS) {
        if (!fs.existsSync(dir)) continue;

        // Recursive helper (simple version, just top level for now or recursive if needed)
        // For now, let's just do top-level files or use a glob pattern if we had one.
        // Let's stick to simple readdir for the example, or maybe walk?
        // To keep it simple and robust, let's just look at top level of these specific dirs.
        // Actually, routes are usually nested. Let's do a simple recursive walk.

        const walk = (d: string): string[] => {
            let results: string[] = [];
            if (!fs.existsSync(d)) return results;
            const list = fs.readdirSync(d);
            list.forEach((file) => {
                const p = path.join(d, file);
                const stat = fs.statSync(p);
                if (stat && stat.isDirectory()) {
                    results = results.concat(walk(p));
                } else {
                    if (file.endsWith('.ts') || file.endsWith('.svelte')) {
                        results.push(p);
                    }
                }
            });
            return results;
        };

        const files = walk(dir);

        for (const fullPath of files) {
            const hash = calculateFileHash(fullPath);

            if (state[fullPath] !== hash) {
                console.log(`📄 Change detected: ${path.relative(process.cwd(), fullPath)}`);
                queue.push({
                    id: `code-${Date.now()}-${path.basename(fullPath)}`,
                    type: 'code',
                    target: fullPath,
                    status: 'pending'
                });
                state[fullPath] = hash;
                added++;
                if (added >= 5) break; // Limit batch size to keep queue manageable
            }
        }
        if (added >= 5) break;
    }

    // Keep the hound alive with random checks if nothing changed
    if (added === 0) {
        // Pick a random dir
        const randomDir = WATCH_DIRS[Math.floor(Math.random() * WATCH_DIRS.length)];
        if (!randomDir) return;

        // Reuse walk to get files
        const walk = (d: string): string[] => { // Duplicate def but safe in block
            // ... simplified walk for randomness ...
            try {
                if (!fs.existsSync(d)) return [];
                const res: string[] = [];
                const list = fs.readdirSync(d);
                for (const f of list) {
                    const p = path.join(d, f);
                    if (fs.statSync(p).isDirectory()) {
                        // shallow dive 1 level
                        const sub = fs.readdirSync(p).filter(x => x.endsWith('.ts') || x.endsWith('.svelte')).map(x => path.join(p, x));
                        res.push(...sub);
                    } else if (f.endsWith('.ts') || f.endsWith('.svelte')) {
                        res.push(p);
                    }
                }
                return res;
            } catch { return []; }
        };

        const files = walk(randomDir);
        if (files.length > 0) {
            const randomFile = files[Math.floor(Math.random() * files.length)];
            queue.push({
                id: `code-random-${Date.now()}-${path.basename(randomFile)}`,
                type: 'code',
                target: randomFile,
                status: 'pending'
            });
            console.log(`🎲 Random check: ${path.relative(process.cwd(), randomFile)}`);
            added++;
        }
    }

    // --- Happy Path Visual Watcher ---
    const SCREENSHOT_DIR = path.resolve(process.cwd(), 'reports/audit/screenshots');
    if (fs.existsSync(SCREENSHOT_DIR)) {
        const pngs = fs.readdirSync(SCREENSHOT_DIR).filter(f => f.endsWith('.png'));

        for (const png of pngs) {
            const fullPath = path.join(SCREENSHOT_DIR, png);
            const hash = calculateFileHash(fullPath);

            if (state[fullPath] !== hash) {
                console.log(`🖼️ New Screenshot detected: ${png}`);
                queue.push({
                    id: `visual-${Date.now()}-${png}`,
                    type: 'visual',
                    target: fullPath,
                    status: 'pending'
                });
                state[fullPath] = hash;
                added++;
            }
        }
    }

    saveState(state);
    saveQueue(queue);

    await checkTestFailures(queue); // Check for failures too
    await triggerReport(queue);     // Check if we should summarize

    if (added > 0) console.log(`📥 Added ${added} jobs to queue.`);
}

async function checkTestFailures(queue: Job[]) {
    if (!fs.existsSync(TEST_RESULTS_FILE)) return;

    try {
        const results = JSON.parse(fs.readFileSync(TEST_RESULTS_FILE, 'utf-8'));
        const state = loadState();

        // Traverse custom structure or standard Playwright JSON
        // Playwright JSON: { suites: [ { specs: [ { tests: [ { results: [ { error: ... } ] } ] } ] } ] }

        const traverse = (suite: any) => {
            if (suite.specs) {
                suite.specs.forEach((spec: any) => {
                    spec.tests.forEach((test: any) => {
                        test.results.forEach((res: any) => {
                            if (res.status === 'failed' && res.errors && res.errors.length > 0) {
                                const error = res.errors[0].message;
                                const stack = res.errors[0].stack;
                                const file = spec.file;
                                const key = `fix-${file}-${error.length}`; // Simple unique key
                                const attachments = res.attachments || [];

                                // Check if we already queued this specific failure
                                if (!state[key]) {
                                    console.log(`🚨 New Test Failure Detected: ${path.basename(file)}`);
                                    queue.push({
                                        id: `fix-${Date.now()}`,
                                        type: 'fix', // Special type
                                        target: file,
                                        fileType: 'test',
                                        status: 'pending',
                                        context: { error, stack, attachments }
                                    });
                                    state[key] = 'queued'; // Mark as seen
                                }
                            }
                        });
                    });
                });
            }
            if (suite.suites) {
                suite.suites.forEach(traverse);
            }
        };

        if (results.suites) {
            results.suites.forEach(traverse);
            saveState(state); // Update state with seen failures
            saveQueue(queue);
        }

    } catch (e) {
        console.error('Error parsing test results:', e);
    }
}

async function triggerReport(queue: Job[]) {
    // Check if we have enough completed visual/fix jobs to warrant a report
    // For simplicity, let's trigger a report if we have > 3 completed jobs in the last 5 minutes AND no pending report job
    const RECENT_WINDOW = 5 * 60 * 1000;
    const now = Date.now();

    // Check if report is already pending/processing
    if (queue.some(j => j.type === 'report' && (j.status === 'pending' || j.status === 'processing'))) return;

    const recentCompleted = queue.filter(j =>
        (j.type === 'visual' || j.type === 'fix') &&
        j.status === 'completed' &&
        j.result && // Ensure it has a result
        parseInt(j.id.split('-')[1] || '0') > (now - RECENT_WINDOW)
    );

    if (recentCompleted.length >= 2) { // Threshold: 2 items
        console.log(`📊 Generating Session Report for ${recentCompleted.length} items...`);
        const results = recentCompleted.map(j => ({
            type: j.type,
            target: path.basename(j.target),
            result: j.result
        }));

        queue.push({
            id: `report-${now}`,
            type: 'report',
            target: 'SESSION_REPORT',
            fileType: 'other',
            status: 'pending',
            context: { results }
        });
        saveQueue(queue);
    }
}

async function processNextJob(specificNode?: any) {
    // 1. Check Capacity FIRST
    let assignedNode = specificNode;
    if (assignedNode) {
        if (!await checkNodeAvailability(assignedNode)) return;
    } else {
        // Fallback for generic calls
        for (const node of [...NODES].sort(() => Math.random() - .5)) {
            if (await checkNodeAvailability(node)) { assignedNode = node; break; }
        }
        if (!assignedNode) return;
    }

    // 2. Claim Job
    const queue = loadQueue();
    const jobIndex = queue.findIndex(j => j.status === 'pending');

    if (jobIndex === -1) {
        await refillQueue();
        return;
    }

    const job = queue[jobIndex];
    if (!job) return;

    queue[jobIndex].status = 'processing';
    saveQueue(queue);

    console.log(`👷 Worker [${assignedNode.name}] claim job: ${job.id}`);

    // 3. Process
    let result = null;
    try {
        if (job.type === 'visual') {
            // Pass specificNode to ensure we use the worker's assigned node
            result = await analyzeImage(job.target, path.basename(job.target), assignedNode);
        } else if (job.type === 'code' || job.type === 'fix' || job.type === 'report') {
            result = await analyzeCode(job, assignedNode);
        }
    } catch (e) {
        console.error(`❌ Error processing job ${job.id}:`, e);
    }

    // 4. Update Status (Load queue again to avoid overwriting other workers' changes)
    const freshQueue = loadQueue();
    const freshIndex = freshQueue.findIndex(j => j.id === job.id); // Find by ID

    if (freshIndex !== -1) {
        if (result) {
            freshQueue[freshIndex].status = 'completed';
            freshQueue[freshIndex].result = result;
            logResult(job, result);

            // 5. Self-Healing: Attempt to auto-fix test failures
            if (job.type === 'fix' && result.issues && result.issues.length > 0) {
                const suggestion = result.issues[0]?.suggestion;
                if (suggestion && job.context?.error) {
                    console.log(`🩹 Attempting self-heal for ${path.basename(job.target)}...`);
                    try {
                        const healResult = await attemptSelfHeal(
                            job.target,
                            job.context.error,
                            suggestion
                        );
                        freshQueue[freshIndex].result.healed = healResult.success;
                        console.log(healResult.success
                            ? `✅ Self-heal succeeded for ${path.basename(job.target)}`
                            : `❌ Self-heal failed for ${path.basename(job.target)}`
                        );
                    } catch (healError) {
                        console.error('Self-heal error:', healError);
                    }
                }
            }
        } else {
            freshQueue[freshIndex].status = 'failed';
        }
        saveQueue(freshQueue);
    }
}


// Main Loop
async function main() {
    console.log('🚀 Intelligent AI QA Worker Started');
    console.log(`📁 Validated Bugs: ${BUGS_FILE}`);
    console.log(`🔌 Connected Nodes: ${NODES.map(n => n.name).join(', ')}`);

    // Spawn a dedicated worker loop for EACH node
    const workers = NODES.map(node => runWorker(node));
    await Promise.all(workers);
}

async function runWorker(node: any) {
    console.log(`✨ Started worker for ${node.name}`);
    while (true) {
        try {
            await processNextJob(node);
            // Random jitter to prevent lock-step race conditions
            await new Promise(r => setTimeout(r, 1000 + Math.random() * 2000));
        } catch (e) {
            console.error(`💥 Work Error (${node.name}):`, e);
            await new Promise(r => setTimeout(r, 5000));
        }
    }
}

// Init files
if (!fs.existsSync(path.dirname(LOG_FILE))) fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true });
if (!fs.existsSync(LOG_FILE)) fs.writeFileSync(LOG_FILE, '# Continuous Audit Log\n\n');
if (!fs.existsSync(BUGS_FILE)) fs.writeFileSync(BUGS_FILE, '# 🚨 Critical Logic & Security Bugs\n\n');

main();
