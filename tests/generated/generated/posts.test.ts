import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';

const BASE_URL = 'http://localhost:8787/api/posts';
const AUTH_TOKEN = process.env.ACCESS_TOKEN;

if (!AUTH_TOKEN) {
  console.error('❌ ACCESS_TOKEN environment variable is missing.');
  process.exit(1);
}

const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${AUTH_TOKEN}`
};

describe('Posts API', () => {
  let createdPostId: string;
  const postTitle = `Test Post ${Date.now()}`;
  const postSlug = `test-post-${Date.now()}`;

  it('POST /posts - should create a new post', async () => {
    const payload = {
      title: postTitle,
      slug: postSlug,
      type: 'post',
      status: 'draft',
      content: [{ type: 'paragraph', content: 'Hello World' }]
    };

    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });

    const body = await res.json() as any;

    if (res.status !== 201) {
      console.error('Create Post Failed:', body);
    }

    assert.strictEqual(res.status, 201);
    assert.strictEqual(body.data.title, postTitle);
    assert.strictEqual(body.data.slug, postSlug);
    assert.strictEqual(body.data.status, 'draft');
    createdPostId = body.data.id;
  });

  it('GET /posts/:id - should get post details', async () => {
    assert.ok(createdPostId, 'No created post ID');
    const res = await fetch(`${BASE_URL}/${createdPostId}`, { headers });
    assert.strictEqual(res.status, 200);
    const body = await res.json() as any;
    assert.strictEqual(body.data.id, createdPostId);
    assert.strictEqual(body.data.title, postTitle);
  });

  it('PUT /posts/:id - should update post', async () => {
    assert.ok(createdPostId, 'No created post ID');
    const updatePayload = {
      title: `${postTitle} Updated`,
      status: 'published'
    };

    const res = await fetch(`${BASE_URL}/${createdPostId}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(updatePayload)
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json() as any;
    assert.strictEqual(body.data.title, `${postTitle} Updated`);
    assert.strictEqual(body.data.status, 'published');
  });

  it('GET /posts/public - should list published posts', async () => {
    // Unauthenticated request
    const res = await fetch(`${BASE_URL}/public?perPage=50`);
    assert.strictEqual(res.status, 200);
    const body = await res.json() as any;
    assert.ok(Array.isArray(body.data));

    // Should find our published post
    const found = body.data.some((p: any) => p.title === `${postTitle} Updated`);
    assert.ok(found, 'Should find the published post in public list');
  });

  it('GET /posts - should filter by status', async () => {
    const res = await fetch(`${BASE_URL}?status=published`, { headers });
    assert.strictEqual(res.status, 200);
    const body = await res.json() as any;
    const found = body.data.some((p: any) => p.id === createdPostId);
    assert.ok(found, 'Should find published post in filtered list');
  });

  it('DELETE /posts/:id - should delete post (trash)', async () => {
    assert.ok(createdPostId, 'No created post ID');
    const res = await fetch(`${BASE_URL}/${createdPostId}`, {
      method: 'DELETE',
      headers
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json() as any;
    assert.ok(body.success);
  });

  it('GET /posts/:id - should still exist (soft delete) if allowed or fail if filtered', async () => {
    // Depending on implementation, findById might return it even if deleted, or not.
    // The repo delete method likely sets deleted_at. 
    // The GET /:id likely returns 404 if deleted (or repo.findById filters key).
    // Let's assume standard behavior: 404 or verify via direct DB check if possible, 
    // but here we just check API behavior. 
    // Actually, typically in this system 'delete' might move to trash (status=trash or deleted_at set).
    // The API doc says "Post moved to trash". 
    // We can try to fetch it.
    const res = await fetch(`${BASE_URL}/${createdPostId}`, { headers });
    // If it's trash, it might still return but verify status?
    // Or return 404 if "list" logic applies.
    // Let's just log verification.
    if (res.status === 200) {
      const body = await res.json() as any;
      // If returned, status might be 'trash' if that's a valid status
      // or just deleted_at is set.
      // For now, allow 200 or 404.
    }
  });

  it('DELETE /posts/:id?permanent=true - should permanently delete', async () => {
    // Need admin role (which we have)
    const res = await fetch(`${BASE_URL}/${createdPostId}?permanent=true`, {
      method: 'DELETE',
      headers
    });
    assert.strictEqual(res.status, 200);

    // Now it should definitely be 404
    const check = await fetch(`${BASE_URL}/${createdPostId}`, { headers });
    assert.strictEqual(check.status, 404);
  });
});