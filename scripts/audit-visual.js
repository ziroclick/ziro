import * as fs from 'fs';
import * as path from 'path';
// Configuration for Distributed LLM Nodes
const NODES = [
    { name: 'Mac Mini M4', url: 'http://192.168.31.48:1234/v1/chat/completions', model: 'qwen/qwen3-vl-8b', active: true },
    { name: 'MacBook Air M4', url: 'http://192.168.31.76:1234/v1/chat/completions', model: 'qwen/qwen3-vl-8b', active: true }
];
const KEY_PAGES = [
    '01_login_success.png',
    '02_dashboard.png',
    '03_editor_state.png',
    '04_settings.png',
    '05_welcome_page.png'
];
async function checkNodeAvailability(node) {
    try {
        const controller = new AbortController();
        setTimeout(() => controller.abort(), 2000); // Fast 2s check
        // Check standard OpenAI models endpoint
        const healthUrl = node.url.replace('/chat/completions', '/models');
        const res = await fetch(healthUrl, { signal: controller.signal });
        return res.ok;
    }
    catch (e) {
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
    if (activeNodes.length === 0)
        return null;
    // Round Robin Distribution
    const node = activeNodes[nodeIndex % activeNodes.length];
    nodeIndex++;
    return node;
}
export async function analyzeImage(imagePath, imageName, specificNode) {
    let node = specificNode;
    if (!node)
        node = await getAvailableNode();
    if (!node) {
        console.error(`❌ No LLM nodes available for ${imageName}`);
        return null;
    }
    console.log(`🔍 Analyzing ${imageName} on [${node.name}]...`);
    const base64Image = fs.readFileSync(imagePath).toString('base64');
    const dataUrl = `data:image/png;base64,${base64Image}`;
    const prompt = `
  You are a Senior UI/UX Auditor. Analyze this screenshot of the Ziro CMS (${imageName}).
  
  Focus on:
  1. **Visual Hierarchy**: clear headers, readable fonts.
  2. **Contrast**: Identify any text that is hard to read.
  3. **Layout**: Alignment issues, padding inconsistencies.
  
  Return a JSON object:
  {
    "page": "${imageName}",
    "score": 1-10,
    "issues": ["list of strings"],
    "suggestions": ["list of strings"]
  }
  `;
    try {
        const response = await fetch(node.url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: node.model,
                messages: [
                    {
                        role: 'user',
                        content: [
                            { type: 'text', text: prompt },
                            { type: 'image_url', image_url: { url: dataUrl } }
                        ]
                    }
                ],
                temperature: 0.1,
                max_tokens: 500
            })
        });
        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }
        const json = await response.json();
        return json.choices[0].message.content;
    }
    catch (error) {
        console.error(`❌ Failed to analyze ${imageName} on ${node.name}:`, error);
        return null;
    }
}
export async function runAudit() {
    const screenshotDir = path.resolve(process.cwd(), 'reports/audit/screenshots');
    const reportPath = path.resolve(process.cwd(), 'reports/audit/AUDIT_REPORT.md');
    let reportContent = '# 🕵️‍♂️ AI Visual Audit Report\n\n';
    if (!fs.existsSync(screenshotDir)) {
        console.error("No screenshots found. Run 'npx playwright test tests/e2e/audit-visual.spec.ts' first.");
        return;
    }
    // Parallel Processing
    const tasks = KEY_PAGES.map(async (file) => {
        const filePath = path.join(screenshotDir, file);
        if (fs.existsSync(filePath)) {
            const analysis = await analyzeImage(filePath, file);
            return analysis ? `## ${file}\n\n${analysis}\n\n---\n` : '';
        }
        return '';
    });
    const results = await Promise.all(tasks);
    reportContent += results.join('');
    fs.writeFileSync(reportPath, reportContent);
    console.log(`✅ Report generated at ${reportPath}`);
}
// Allow standalone execution
if (import.meta.url === `file://${process.argv[1]}`) {
    runAudit();
}
