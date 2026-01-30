import * as fs from 'fs';
import * as path from 'path';

// LLM Configuration
const NODES = [
    { name: 'Mac Mini M4', url: 'http://192.168.31.48:1234/v1/chat/completions', model: 'qwen/qwen3-vl-8b' },
    { name: 'MacBook Air M4', url: 'http://192.168.31.76:1234/v1/chat/completions', model: 'qwen/qwen3-vl-8b' }
];

export interface UXReview {
    overallScore: number;
    categories: {
        visualHierarchy: { score: number; notes: string[] };
        usability: { score: number; notes: string[] };
        accessibility: { score: number; notes: string[] };
        consistency: { score: number; notes: string[] };
        modernDesign: { score: number; notes: string[] };
    };
    strengths: string[];
    improvements: string[];
    prioritizedTodos: {
        priority: 'P0' | 'P1' | 'P2';
        task: string;
        category: string;
    }[];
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
 * Perform a holistic UX critique of a screenshot
 */
export async function critiqueUX(
    screenshotPath: string,
    pageName: string
): Promise<UXReview> {
    const node = await getAvailableNode();
    if (!node) {
        throw new Error('No LLM nodes available');
    }

    console.log(`🎨 Critiquing UX for ${pageName}...`);

    const base64Image = fs.readFileSync(screenshotPath).toString('base64');
    const dataUrl = `data:image/png;base64,${base64Image}`;

    const prompt = `
You are a Senior UX/UI Designer reviewing a screenshot of "${pageName}" from Ziro CMS.

Analyze this screenshot and provide a comprehensive UX critique.

## Evaluation Criteria:
1. **Visual Hierarchy** (1-10): Is the most important content prominent? Clear headings?
2. **Usability** (1-10): Is navigation intuitive? Are buttons/actions clear?
3. **Accessibility** (1-10): Sufficient contrast? Text readable? Interactive elements obvious?
4. **Consistency** (1-10): Consistent spacing, colors, fonts? Follows design system?
5. **Modern Design** (1-10): Does it feel current? Appropriate use of space, shadows, etc?

Return a JSON object (no markdown, no code blocks):
{
  "overallScore": 1-100,
  "categories": {
    "visualHierarchy": { "score": 1-10, "notes": ["observation1", "observation2"] },
    "usability": { "score": 1-10, "notes": ["..."] },
    "accessibility": { "score": 1-10, "notes": ["..."] },
    "consistency": { "score": 1-10, "notes": ["..."] },
    "modernDesign": { "score": 1-10, "notes": ["..."] }
  },
  "strengths": ["What's working well"],
  "improvements": ["What could be better"],
  "prioritizedTodos": [
    { "priority": "P0" | "P1" | "P2", "task": "Specific actionable fix", "category": "usability" }
  ]
}

Priority levels:
- P0: Critical - Must fix immediately (broken UX, unusable)
- P1: High - Should fix soon (confusing, poor experience)
- P2: Low - Nice to have (polish, minor improvements)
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
                temperature: 0.3,
                max_tokens: 2000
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

        const result = JSON.parse(content) as UXReview;

        const emoji = result.overallScore >= 80 ? '🌟' : result.overallScore >= 60 ? '👍' : '⚠️';
        console.log(`${emoji} ${pageName}: UX Score ${result.overallScore}/100`);

        return result;

    } catch (error) {
        console.error(`❌ UX critique failed for ${pageName}:`, error);
        return {
            overallScore: 0,
            categories: {
                visualHierarchy: { score: 0, notes: ['Error during analysis'] },
                usability: { score: 0, notes: [] },
                accessibility: { score: 0, notes: [] },
                consistency: { score: 0, notes: [] },
                modernDesign: { score: 0, notes: [] }
            },
            strengths: [],
            improvements: ['Unable to complete analysis'],
            prioritizedTodos: []
        };
    }
}

/**
 * Generate a UX Critique Report for all screenshots
 */
export async function generateUXReport(
    screenshotDir: string,
    outputPath: string
): Promise<void> {
    if (!fs.existsSync(screenshotDir)) {
        console.error(`Screenshot directory not found: ${screenshotDir}`);
        return;
    }

    const screenshots = fs.readdirSync(screenshotDir).filter(f => f.endsWith('.png'));

    let report = `# 🎨 UX Critique Report

Generated: ${new Date().toISOString()}

---

`;

    const allTodos: { priority: string; task: string; page: string }[] = [];

    for (const screenshot of screenshots) {
        const screenshotPath = path.join(screenshotDir, screenshot);
        const pageName = screenshot.replace('.png', '').replace(/_/g, ' ');

        const review = await critiqueUX(screenshotPath, pageName);

        report += `## ${pageName}

**Overall Score:** ${review.overallScore}/100

| Category | Score | Notes |
|----------|-------|-------|
| Visual Hierarchy | ${review.categories.visualHierarchy.score}/10 | ${review.categories.visualHierarchy.notes.join(', ') || 'N/A'} |
| Usability | ${review.categories.usability.score}/10 | ${review.categories.usability.notes.join(', ') || 'N/A'} |
| Accessibility | ${review.categories.accessibility.score}/10 | ${review.categories.accessibility.notes.join(', ') || 'N/A'} |
| Consistency | ${review.categories.consistency.score}/10 | ${review.categories.consistency.notes.join(', ') || 'N/A'} |
| Modern Design | ${review.categories.modernDesign.score}/10 | ${review.categories.modernDesign.notes.join(', ') || 'N/A'} |

**Strengths:** ${review.strengths.join(', ') || 'None identified'}

**Improvements:** ${review.improvements.join(', ') || 'None identified'}

---

`;

        // Collect todos
        for (const todo of review.prioritizedTodos) {
            allTodos.push({ ...todo, page: pageName });
        }
    }

    // Add consolidated todo list
    report += `## 📋 Prioritized TODO List

### P0 - Critical
${allTodos.filter(t => t.priority === 'P0').map(t => `- [ ] **${t.page}**: ${t.task}`).join('\n') || 'None'}

### P1 - High Priority
${allTodos.filter(t => t.priority === 'P1').map(t => `- [ ] **${t.page}**: ${t.task}`).join('\n') || 'None'}

### P2 - Nice to Have
${allTodos.filter(t => t.priority === 'P2').map(t => `- [ ] **${t.page}**: ${t.task}`).join('\n') || 'None'}
`;

    fs.writeFileSync(outputPath, report);
    console.log(`\n📊 UX Report saved to: ${outputPath}`);
}

// CLI execution
if (import.meta.url === `file://${process.argv[1]}`) {
    const args = process.argv.slice(2);

    if (args.length < 1) {
        console.log('Usage: npx tsx ux-critic.ts <screenshot.png> [page-name]');
        console.log('   or: npx tsx ux-critic.ts --report <screenshot-dir> <output.md>');
        process.exit(1);
    }

    if (args[0] === '--report') {
        const [, screenshotDir, outputPath] = args;
        generateUXReport(screenshotDir, outputPath || 'reports/sentinel/UX_CRITIQUE.md');
    } else {
        const [screenshotPath, pageName] = args;
        critiqueUX(screenshotPath, pageName || path.basename(screenshotPath)).then(result => {
            console.log('\n📊 UX Review:');
            console.log(JSON.stringify(result, null, 2));
        });
    }
}
