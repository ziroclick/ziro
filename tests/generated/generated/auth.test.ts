import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';

const BASE_URL = 'http://localhost:8787/api';
const AUTH_URL = `${BASE_URL}/auth`;
const USERS_URL = `${BASE_URL}/users`;

const ADMIN_TOKEN = process.env.ACCESS_TOKEN; // Needed to create the test user

if (!ADMIN_TOKEN) {
  console.error('❌ ACCESS_TOKEN (Admin) environment variable is missing.');
  process.exit(1);
}

const TEST_USER = {
  email: `auth.test.${Date.now()}@ziro.local`,
  password: 'password123', // Short pin? No, validation might be 6 digits?
  // Wait, auth.ts checks: if (!/^\d{6}$/.test(body.password)) -> Must be 6 digit PIN!
  // So 'password123' is invalid if the new auth logic is PIN based.
  // Checking auth.ts from view_file: yes, it enforces 6-digit PIN.
  pin: '123456'
};

describe('Auth API (E2E)', () => {
  let accessToken: string;
  let refreshToken: string;
  let userId: string;

  before(async () => {
    // Create a user to test login with
    const res = await fetch(USERS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ADMIN_TOKEN}`
      },
      body: JSON.stringify({
        email: TEST_USER.email,
        password: TEST_USER.pin,
        name: 'Auth Test User',
        role: 'viewer'
      })
    });

    if (res.status !== 201) {
      const txt = await res.text();
      console.error('Setup: Failed to create test user', txt);
      throw new Error('Setup failed');
    }

    const data = await res.json() as any;
    userId = data.id;
    console.log(`Setup: Created user ${TEST_USER.email} (${userId})`);
  });

  after(async () => {
    if (userId) {
      await fetch(`${USERS_URL}/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${ADMIN_TOKEN}` }
      });
      console.log(`Teardown: Deleted user ${userId}`);
    }
  });

  it('POST /auth/login - should fail with invalid credentials', async () => {
    const res = await fetch(`${AUTH_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: TEST_USER.email, password: '000000' })
    });
    assert.strictEqual(res.status, 401, 'Should return 401 for bad PIN');
  });

  it('POST /auth/login - should succeed with valid credentials', async () => {
    const res = await fetch(`${AUTH_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: TEST_USER.email, password: TEST_USER.pin })
    });

    if (res.status !== 200) {
      const err = await res.json().catch(() => ({}));
      console.error('Login Failed:', err);
    }

    assert.strictEqual(res.status, 200, 'Should return 200 for valid credentials');

    const body = await res.json() as any;
    assert.strictEqual(body.success, true);
    assert.ok(body.data.accessToken, 'Should return access token');
    assert.ok(body.data.refreshToken, 'Should return refresh token');
    assert.strictEqual(body.data.user.email, TEST_USER.email);

    accessToken = body.data.accessToken;
    refreshToken = body.data.refreshToken;
  });

  it('GET /auth/me - should return user profile with valid token', async () => {
    assert.ok(accessToken, 'Access token required from login step');

    const res = await fetch(`${AUTH_URL}/me`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json() as any;
    assert.strictEqual(body.data.email, TEST_USER.email);
  });

  it('GET /auth/me - should fail without token', async () => {
    const res = await fetch(`${AUTH_URL}/me`);
    assert.strictEqual(res.status, 401);
  });

  it('POST /auth/refresh - should get new token with valid refresh token', async () => {
    assert.ok(refreshToken, 'Refresh token required');

    const res = await fetch(`${AUTH_URL}/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });

    assert.strictEqual(res.status, 200);
    const body = await res.json() as any;
    assert.ok(body.data.accessToken, 'Should return new access token');

    // Update current token
    accessToken = body.data.accessToken;
  });

  it('POST /auth/logout - should invalidate refresh token', async () => {
    assert.ok(refreshToken, 'Refresh token required');

    const res = await fetch(`${AUTH_URL}/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });

    assert.strictEqual(res.status, 200);

    // Verify refresh fails now
    const refreshRes = await fetch(`${AUTH_URL}/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });

    assert.strictEqual(refreshRes.status, 401, 'Refreshed token should be invalidated');
  });
});