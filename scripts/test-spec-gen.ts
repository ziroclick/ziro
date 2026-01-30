
import * as fs from 'fs';
import * as path from 'path';

const NODE_URL = 'http://192.168.31.76:1234/v1/chat/completions';

async function testGen() {
    const prompt = "Hello, generate a spec.";
    console.log("Sending request...");
    try {
        const res = await fetch(NODE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'qwen/qwen3-vl-8b',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.2
            })
        });

        console.log("Status:", res.status, res.statusText);
        const text = await res.text();
        console.log("Body:", text);
    } catch (e) {
        console.error("Error:", e);
    }
}

testGen();
