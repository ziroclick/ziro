import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';

const BASE_URL = 'http://localhost:8787/api/users';
const AUTH_TOKEN = process.env.ACCESS_TOKEN;

if (!AUTH_TOKEN) {
  console.error('❌ ACCESS_TOKEN environment variable is missing.');
  process.exit(1);
}

const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${AUTH_TOKEN}`
};

describe('Users API', () => {
  let createdUserId: string;
  const testEmail = `test.user.${Date.now()}@ziro.local`;

  it('GET /users/me - should return current user profile', async () => {
    const res = await fetch(`${BASE_URL}/me`, { headers });
    assert.strictEqual(res.status, 200);
    const data = await res.json() as any;
    assert.ok(data.id);
    assert.ok(data.email);
    assert.strictEqual(data.role, 'admin'); // Assuming admin token
  });

  it('POST /users - should create a new user (Admin)', async () => {
    const payload = {
      email: testEmail,
      password: 'password123',
      name: 'Test User',
      role: 'viewer'
    };

    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });

    const data = await res.json() as any;

    if (res.status !== 201) {
      console.error('Create User Failed:', data);
    }

    assert.strictEqual(res.status, 201);
    assert.strictEqual(data.email, testEmail);
    assert.strictEqual(data.role, 'viewer');
    createdUserId = data.id;
  });

  it('GET /users - should list users with pagination', async () => {
    const res = await fetch(`${BASE_URL}?page=1&limit=5`, { headers });
    assert.strictEqual(res.status, 200);
    const data = await res.json() as any;
    assert.strictEqual(typeof data.total, 'number');
    assert.ok(Array.isArray(data.data));
    assert.ok(data.data.length > 0);
  });

  it('GET /users - should filter by search', async () => {
    const res = await fetch(`${BASE_URL}?search=Test User`, { headers });
    assert.strictEqual(res.status, 200);
    const data = await res.json() as any;
    // Check if any returned user matches our created user
    const found = data.data.some((u: any) => u.email === testEmail);
    assert.ok(found, 'Created user should be found in search');
  });

  it('GET /users/:id - should get user details', async () => {
    assert.ok(createdUserId, 'No created user ID');
    const res = await fetch(`${BASE_URL}/${createdUserId}`, { headers });
    assert.strictEqual(res.status, 200);
    const data = await res.json() as any;
    assert.strictEqual(data.id, createdUserId);
    assert.strictEqual(data.email, testEmail);
  });

  it('PUT /users/:id - should update user details', async () => {
    assert.ok(createdUserId, 'No created user ID');
    const updatePayload = {
      name: 'Updated Test User',
      role: 'editor'
    };

    const res = await fetch(`${BASE_URL}/${createdUserId}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(updatePayload)
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json() as any;
    assert.strictEqual(data.name, 'Updated Test User');
    assert.strictEqual(data.role, 'editor');
  });

  it('DELETE /users/:id - should delete user', async () => {
    assert.ok(createdUserId, 'No created user ID');
    const res = await fetch(`${BASE_URL}/${createdUserId}`, {
      method: 'DELETE',
      headers
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json() as any;
    assert.strictEqual(data.success, true);

    // Verify deletion
    const checkRes = await fetch(`${BASE_URL}/${createdUserId}`, { headers });
    assert.strictEqual(checkRes.status, 404);
  });

  it('POST /users - should fail with duplicate email', async () => {
    const freshEmail = `dup.${Date.now()}@ziro.local`;
    const payload = {
      email: freshEmail,
      password: '123',
      name: 'Dup User'
    };

    // First create
    await fetch(BASE_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });

    // Second create
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });

    assert.strictEqual(res.status, 409);
    const data = await res.json() as any;
    assert.strictEqual(data.error, 'Email already exists');
  });
});