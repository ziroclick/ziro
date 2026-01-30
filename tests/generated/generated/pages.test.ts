
import { describe, it } from 'node:test';
import assert from 'node:assert';

const BASE_URL = 'http://localhost:8787/api/pages';
const AUTH_TOKEN = process.env.ACCESS_TOKEN;

if (!AUTH_TOKEN) {
    console.error('❌ ACCESS_TOKEN environment variable is missing. Run with specific token.');
    process.exit(1);
}

const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${AUTH_TOKEN}`
};

describe('Pages API (E2E)', () => {
    let createdPageId: string;
    const uniqueSlug = `test-page-${Date.now()}`;

    it('POST /pages - should create a new page', async () => {
        const payload = {
            title: 'Automation Test Page',
            slug: uniqueSlug,
            content: [
                {
                    type: 'ziro:paragraph',
                    props: { content: 'Hello from automation' }
                }
            ],
            status: 'published' // Publish immediately to test public access
        };

        const res = await fetch(BASE_URL, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload)
        });

        if (res.status !== 201) {
            const err = await res.json().catch(() => ({}));
            console.error('Create Page Failed:', err);
        }

        assert.strictEqual(res.status, 201);
        const body = await res.json() as any;
        assert.strictEqual(body.data.title, payload.title);
        assert.strictEqual(body.data.slug, payload.slug);

        createdPageId = body.data.id;
    });

    it('GET /pages/:slug - should retrieve page by slug', async () => {
        const res = await fetch(`${BASE_URL}/${uniqueSlug}`, { headers });
        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;
        assert.strictEqual(body.data.id, createdPageId);
        assert.strictEqual(body.data.title, 'Automation Test Page');
    });

    it('GET /pages/:slug/render - should return HTML for published page', async () => {
        const res = await fetch(`${BASE_URL}/${uniqueSlug}/render`);
        assert.strictEqual(res.status, 200);
        const text = await res.text();
        assert.ok(text.startsWith('<!DOCTYPE html>'), 'Should return HTML doctype');
        assert.ok(text.includes('Hello from automation'), 'Should contain content');
    });

    it('PUT /pages/:id - should update page content', async () => {
        assert.ok(createdPageId);
        const updatePayload = {
            title: 'Updated Test Page',
            excerpt: 'This is an updated excerpt'
        };

        const res = await fetch(`${BASE_URL}/${createdPageId}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify(updatePayload)
        });

        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;
        assert.strictEqual(body.data.updated, true);

        // Verify update
        const getRes = await fetch(`${BASE_URL}/${uniqueSlug}`, { headers });
        const getData = await getRes.json() as any;
        assert.strictEqual(getData.data.title, 'Updated Test Page');
        assert.strictEqual(getData.data.excerpt, 'This is an updated excerpt');
    });

    it('DELETE /pages/:id - should delete page', async () => {
        assert.ok(createdPageId);
        const res = await fetch(`${BASE_URL}/${createdPageId}?permanent=true`, {
            method: 'DELETE',
            headers
        });

        assert.strictEqual(res.status, 200);

        // Verify Gone
        const checkRes = await fetch(`${BASE_URL}/${uniqueSlug}`, { headers });
        assert.strictEqual(checkRes.status, 404);
    });
});
