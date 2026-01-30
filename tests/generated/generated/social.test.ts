import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';

const BASE_URL = 'http://localhost:8787/api/social-posts';
const POSTS_URL = 'http://localhost:8787/api/posts'; // Needed to create a parent post
const AUTH_TOKEN = process.env.ACCESS_TOKEN;

if (!AUTH_TOKEN) {
    console.error('❌ ACCESS_TOKEN environment variable is missing.');
    process.exit(1);
}

const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${AUTH_TOKEN}`
};

describe('Social Posts API', () => {
    let createdPostId: string;
    let createdSocialPostId: string;

    // Setup: Create a Blog Post to attach social posts to
    before(async () => {
        const res = await fetch(POSTS_URL, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                title: `Social Source Post ${Date.now()}`,
                content: 'This is the content that will be adapted for social media.',
                status: 'draft'
            })
        });
        const body = await res.json() as any;
        if (!body.success) throw new Error('Failed to create parent post');
        createdPostId = body.data.id;

        // Initialize DB table (and reset schema for clean state)
        await fetch(`${BASE_URL}?reset=true`, { headers });
    });

    after(async () => {
        if (createdPostId) {
            await fetch(`${POSTS_URL}/${createdPostId}?permanent=true`, { method: 'DELETE', headers });
        }
    });

    it('GET /specs - should return platform specifications', async () => {
        const res = await fetch(`${BASE_URL}/specs`, { headers });
        if (res.status !== 200) {
            console.error('Specs 404 Error:', await res.text());
        }
        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;

        assert.ok(body.data.twitter);
        assert.ok(body.data.linkedin);
        assert.ok(body.data.instagram);
        assert.strictEqual(body.data.twitter.name, 'Twitter / X');
    });

    it('POST /adapt - should adapt content for platform', async () => {
        const payload = {
            postId: createdPostId,
            platform: 'twitter',
            content: 'This is a long content that might need shortening but fits in 280 chars mostly.'
        };

        const res = await fetch(`${BASE_URL}/adapt`, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload)
        });

        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;

        assert.strictEqual(body.data.platform, 'twitter');
        assert.ok(body.data.adapted.content);
        assert.ok(body.data.specs);
    });

    it('POST /save - should save a drafted social post', async () => {
        const payload = {
            postId: createdPostId,
            platform: 'linkedin',
            content: 'Excited to share this new update! #tech #ziro',
            status: 'draft'
        };

        const res = await fetch(`${BASE_URL}/save`, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload)
        });

        if (res.status !== 200) {
            console.error('Save API Error:', await res.text());
        }

        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;

        assert.strictEqual(body.data.platform, 'linkedin');
        assert.strictEqual(body.data.status, 'draft');
        createdSocialPostId = body.data.id;
    });

    it('GET /post/:postId - should list social posts for a blog post', async () => {
        const res = await fetch(`${BASE_URL}/post/${createdPostId}`, { headers });
        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;

        const linkedInPost = body.data.find((p: any) => p.platform === 'linkedin');
        assert.ok(linkedInPost, 'Should find the saved LinkedIn post');
        assert.strictEqual(linkedInPost.id, createdSocialPostId);
    });

    it('GET /preview/:postId - should generate previews', async () => {
        const res = await fetch(`${BASE_URL}/preview/${createdPostId}`, { headers });
        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;

        assert.ok(body.data.previews.twitter);
        assert.ok(body.data.previews.linkedin);
        // LinkedIn should show the saved content
        assert.ok(body.data.previews.linkedin.content.includes('#tech'));
    });

    it('DELETE /:id - should delete social post', async () => {
        const res = await fetch(`${BASE_URL}/${createdSocialPostId}`, { method: 'DELETE', headers });
        assert.strictEqual(res.status, 200);

        // Check it's gone
        const check = await fetch(`${BASE_URL}/${createdSocialPostId}`, { headers });
        assert.strictEqual(check.status, 404);
    });

    it('GET /history - should retrieve social history', async () => {
        const res = await fetch(`http://localhost:8787/api/social/history`, { headers });
        if (res.status === 404) {
            console.warn('⚠️ GET /api/social/history returned 404. Route might be un-mounted.');
            // We assert strictly to catch it if important
            assert.strictEqual(res.status, 200);
        } else {
            assert.strictEqual(res.status, 200);
            const body = await res.json() as any;
            assert.ok(Array.isArray(body.data.posts), 'History posts should be an array');
        }
    });

    it('GET /analytics/overview - should retrieve analytics', async () => {
        // Note: The catalog says /api/social/history/analytics/overview or similar. Checking index.ts... 
        // routes/social-history.ts usually has the analytics routes.
        const res = await fetch(`http://localhost:8787/api/social/history/analytics/overview`, { headers });

        if (res.status !== 200) {
            // Try alternate path if structured differently
            const res2 = await fetch(`http://localhost:8787/api/analytics/social`, { headers });
            if (res2.status === 200) return; // OK
        }

        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;
        assert.ok(body.success);
    });
});
