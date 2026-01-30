
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';

const BASE_URL = 'http://localhost:8787/api';
const POSTS_URL = `${BASE_URL}/pages`; // We use a page as a target for comments, or posts
// Note: Comments can be attached to any post-like entity. We'll reuse the logic from pages.test.ts to make a dummy post.
const COMMENTS_URL = `${BASE_URL}/comments`;

const AUTH_TOKEN = process.env.ACCESS_TOKEN;

if (!AUTH_TOKEN) {
    console.error('❌ ACCESS_TOKEN environment variable is missing.');
    process.exit(1);
}

const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${AUTH_TOKEN}`
};

describe('Comments API (E2E)', () => {
    let postId: string;
    let commentId: string;

    // Setup: Create a post to attach comments to
    before(async () => {
        const res = await fetch(POSTS_URL, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                title: 'Commentable Post',
                status: 'published',
                content: []
            })
        });
        const body = await res.json() as any;
        if (body.success) {
            postId = body.data.id;
        } else {
            console.error('Setup failed: Could not create post for comments test');
            throw new Error('Setup failed');
        }
    });

    after(async () => {
        if (postId) {
            // Cleanup post
            await fetch(`${POSTS_URL}/${postId}?permanent=true`, {
                method: 'DELETE',
                headers
            });
        }
    });

    it('POST /comments - should create a comment (authenticated)', async () => {
        const payload = {
            postId,
            content: 'This is a test comment'
        };

        const res = await fetch(COMMENTS_URL, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload)
        });

        assert.strictEqual(res.status, 201);
        const body = await res.json() as any;
        assert.strictEqual(body.data.content, payload.content);
        assert.strictEqual(body.data.status, 'approved'); // Auth users are auto-approved

        commentId = body.data.id;
    });

    it('POST /comments - should create a comment (guest/unauthenticated)', async () => {
        // Without Auth Header
        const payload = {
            postId,
            content: 'Guest comment',
            authorName: 'Guest User',
            authorEmail: 'guest@example.com'
        };

        const res = await fetch(COMMENTS_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }, // No Auth
            body: JSON.stringify(payload)
        });

        assert.strictEqual(res.status, 201);
        const body = await res.json() as any;
        assert.strictEqual(body.data.status, 'pending'); // Guests are pending
    });

    it('PUT /comments/:id - should update own comment', async () => {
        assert.ok(commentId);
        const res = await fetch(`${COMMENTS_URL}/${commentId}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify({ content: 'Updated content' })
        });

        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;
        assert.strictEqual(body.data.content, 'Updated content');
    });

    it('POST /comments/:id/reply - should create a reply', async () => {
        assert.ok(commentId);
        const res = await fetch(`${COMMENTS_URL}/${commentId}/reply`, {
            method: 'POST',
            headers, // Admin/Editor only
            body: JSON.stringify({ content: 'Admin reply' })
        });

        assert.strictEqual(res.status, 201);
        const body = await res.json() as any;
        assert.strictEqual(body.data.parentId, commentId);
    });

    it('GET /comments/post/:postId - should list approved comments', async () => {
        const res = await fetch(`${COMMENTS_URL}/post/${postId}`);
        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;

        assert.ok(Array.isArray(body.data));
        // Should include the auto-approved user comment + admin reply
        // Should NOT include the pending guest comment
        const contentList = body.data.map((c: any) => c.content);
        assert.ok(contentList.includes('Updated content'));
        assert.ok(!contentList.includes('Guest comment'));
    });

    it('DELETE /comments/:id - should delete comment', async () => {
        assert.ok(commentId);
        const res = await fetch(`${COMMENTS_URL}/${commentId}`, {
            method: 'DELETE',
            headers
        });

        assert.strictEqual(res.status, 200);

        // Verify Gone
        const checkRes = await fetch(`${COMMENTS_URL}/${commentId}`, { headers });
        assert.strictEqual(checkRes.status, 404);
    });
});
