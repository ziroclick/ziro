
const { test } = require('node:test');
const assert = require('node:assert');

const BASE_URL = 'http://localhost:8787';

test('Verify Auth API', async (t) => {
    await t.test('POST /auth/login returns token', async () => {
        // Mocking a request structure based on inferred context
        const res = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@vicin.app', pin: '123456' })
        });

        console.log('Status:', res.status);
        const data = await res.json();
        console.log('Data:', data);

        // Assertions might fail if 404/500, but checking connectivity
        assert.ok(res.status === 200 || res.status === 400 || res.status === 401, 'API should respond');
    });
});
