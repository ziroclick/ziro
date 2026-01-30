import * as fs from 'fs';
import * as path from 'path';
const SRC_DIR = path.resolve(process.cwd(), 'apps/admin/src/routes');
const SPEC_DIR = path.resolve(process.cwd(), 'specs/admin');
// Distributed Nodes
const NODES = [
    { name: 'Mac Mini', url: 'http://192.168.31.48:1234/v1/chat/completions' },
    { name: 'MacBook Air', url: 'http://192.168.31.76:1234/v1/chat/completions' }
];
// Ensure spec dir exists
if (!fs.existsSync(SPEC_DIR))
    fs.mkdirSync(SPEC_DIR, { recursive: true });
async function generateSpec(filePath, relativePath, nodeUrl) {
    const code = fs.readFileSync(filePath, 'utf-8');
    const specPath = path.join(SPEC_DIR, relativePath.replace('+page.svelte', 'spec.md').replace('+layout.svelte', 'layout_spec.md'));
    // Ensure dir for spec exists
    if (!fs.existsSync(path.dirname(specPath)))
        fs.mkdirSync(path.dirname(specPath), { recursive: true });
    if (fs.existsSync(specPath)) {
        console.log(`⏭️  [Skipped] ${relativePath}`);
        return;
    }
    console.log(`⚡ [Processing] ${relativePath} on ${nodeUrl.split(':')[1].replace('//', '')}...`);
    const prompt = `
    Analyze this Svelte source code and generate a "Golden Specification" for UI/UX/Logic.
    
    Format as Markdown:
    # [Page Title] Golden Spec
    
    ## Visual Requirements
    - [ ] Layout: (e.g. Centered, Sidebar, Grid)
    - [ ] Components: (e.g. Button primary, Input text)
    - [ ] Styling: (e.g. Colors, rounded corners, shadows)
    - [ ] Typography: (e.g. Headers, text colors)
    
    ## Functional Requirements
    - [ ] Interactions: (e.g. Click X -> Modal opens)
    - [ ] Data: (e.g. Display list of items from API)
    - [ ] States: (e.g. Loading spinner, Error toast)
    
    SOURCE CODE:
    \`\`\`svelte
    ${code.slice(0, 5000)} 
    \`\`\`
    `;
    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 120000); // 2 min timeout
        const res = await fetch(nodeUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'qwen/qwen3-vl-8b',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.2
            }),
            signal: controller.signal
        });
        clearTimeout(timeout);
        if (!res.ok)
            throw new Error(`${res.status} ${res.statusText}`);
        const json = await res.json();
        const content = json.choices[0].message.content;
        fs.writeFileSync(specPath, content);
        console.log(`✅ [Generated] ${relativePath}`);
    }
    catch (e) {
        console.error(`❌ [Failed] ${relativePath} on ${nodeUrl}:`, e);
    }
}
// File Queue
const fileQueue = [];
function collectFiles(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            collectFiles(fullPath);
        }
        else if (file === '+page.svelte') {
            fileQueue.push({
                filePath: fullPath,
                relative: path.relative(SRC_DIR, fullPath)
            });
        }
    }
}
async function startWorker(node) {
    console.log(`🚀 Worker started for ${node.name} (${node.url})`);
    while (fileQueue.length > 0) {
        const task = fileQueue.shift();
        if (!task)
            break;
        await generateSpec(task.filePath, task.relative, node.url);
    }
    console.log(`🏁 Worker finished for ${node.name}`);
}
async function main() {
    console.log('📦 Collecting files...');
    collectFiles(SRC_DIR);
    console.log(`Found ${fileQueue.length} files to process.`);
    console.log('🔥 Launching Parallel Workers...');
    await Promise.all(NODES.map(node => startWorker(node)));
    console.log('✨ All specs generated.');
}
main();
