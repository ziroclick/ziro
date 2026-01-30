import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Endpoints configuration
const ENDPOINTS = [
    {
        name: 'Mac Mini M4 (Qwen-VL)',
        url: 'http://192.168.31.48:1234/v1/chat/completions',
        model: 'qwen/qwen3-vl-8b'
    },
    {
        name: 'MacBook Air M4 (Qwen-VL)',
        url: 'http://192.168.31.76:1234/v1/chat/completions',
        model: 'qwen/qwen3-vl-8b'
    }
];

// Use a placeholder or wait for a real screenshot
const SCREENSHOT_PATH = path.resolve(__dirname, '../reports/audit/screenshots/01_login_success.png');

async function benchmarkEndpoint(endpoint: typeof ENDPOINTS[0]) {
    console.log(`⏱️  Benchmarking ${endpoint.name}...`);

    // Check for screenshot, otherwise create a 1x1 black pixel dummy
    let dataUrl;
    if (fs.existsSync(SCREENSHOT_PATH)) {
        const base64Image = fs.readFileSync(SCREENSHOT_PATH).toString('base64');
        dataUrl = `data:image/png;base64,${base64Image}`;
    } else {
        console.warn(`⚠️ Screenshot not found. Using dummy image for connectivity test.`);
        // 1x1 transparent pixel base64
        dataUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
    }

    const startTime = Date.now();

    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 60000); // 60s timeout

        const response = await fetch(endpoint.url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal as AbortSignal, // Explicit cast
            body: JSON.stringify({
                model: endpoint.model,
                messages: [
                    {
                        role: 'user',
                        content: [
                            { type: 'text', text: 'Describe the main button color in this image in one word.' },
                            { type: 'image_url', image_url: { url: dataUrl } }
                        ]
                    }
                ],
                max_tokens: 10
            })
        });

        clearTimeout(timeout);

        const duration = Date.now() - startTime;

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const json = await response.json() as any; // Cast to any to avoid unknown error
        const answer = json.choices?.[0]?.message?.content || 'No response';

        console.log(`✅ ${endpoint.name}: ${duration}ms | Answer: "${answer}"`);

        return {
            name: endpoint.name,
            url: endpoint.url,
            duration,
            status: 'ok',
            answer
        };

    } catch (error: any) { // Explicit any
        console.log(`❌ ${endpoint.name}: Failed - ${error.message}`);
        return {
            name: endpoint.name,
            url: endpoint.url,
            duration: -1,
            status: 'error',
            error: error.message
        };
    }
}

async function runBenchmark() {
    console.log('🚀 Starting LLM Benchmark...');

    const results = await Promise.all(ENDPOINTS.map(ep => benchmarkEndpoint(ep)));

    console.log('\n📊 Benchmark Results:');
    console.table(results);

    const best = results
        .filter(r => r.status === 'ok')
        .sort((a, b) => a.duration - b.duration)[0];

    if (best) {
        console.log(`\n🏆 Winner: ${best.name} is the fastest (${best.duration}ms).`);
    } else {
        console.log('\n⚠️ No endpoints available.');
    }
}

runBenchmark();
