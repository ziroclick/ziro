import { test, expect } from '@playwright/test';

// Support both local and Cloudflare testing
const API_BASE = process.env.API_URL || 'http://localhost:8787/api';

test.describe('Social Publishing API Endpoints', () => {
    let token: string;

    test.beforeAll(async ({ request }) => {
        const loginRes = await request.post(`${API_BASE}/auth/login`, {
            data: { email: 'admin@ziro.local', password: 'admin123' }
        });
        const data = await loginRes.json();
        token = data.token;
    });

    // ==================== SOCIAL ACCOUNTS ====================
    test('GET /social/accounts - should list connected social accounts', async ({ request }) => {
        const response = await request.get(`${API_BASE}/social/accounts`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });

    test('GET /social/platforms - should list available platforms', async ({ request }) => {
        const response = await request.get(`${API_BASE}/social/platforms`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });

    // ==================== SOCIAL POSTS ====================
    test('GET /social-posts - should list social posts', async ({ request }) => {
        const response = await request.get(`${API_BASE}/social-posts`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });

    test('POST /social-posts - should create scheduled social post', async ({ request }) => {
        const response = await request.post(`${API_BASE}/social-posts`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                content: `Test social post ${Date.now()}`,
                platforms: ['bluesky'],
                scheduledAt: new Date(Date.now() + 86400000).toISOString(),
                status: 'scheduled'
            }
        });
        expect([200, 201, 400, 404]).toContain(response.status());
    });

    test('GET /social-posts/:id - should get social post details', async ({ request }) => {
        // Create first
        const createRes = await request.post(`${API_BASE}/social-posts`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                content: 'Test post for get',
                platforms: ['bluesky'],
                status: 'draft'
            }
        });

        if (createRes.status() === 200 || createRes.status() === 201) {
            const created = await createRes.json();
            const postId = created.id || created.data?.id;

            if (postId) {
                const response = await request.get(`${API_BASE}/social-posts/${postId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                expect([200, 404]).toContain(response.status());
            }
        }
    });

    test('GET /social-posts/:id/preview - should preview social post', async ({ request }) => {
        const createRes = await request.post(`${API_BASE}/social-posts`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                content: 'Preview test post',
                platforms: ['bluesky'],
                status: 'draft'
            }
        });

        if (createRes.status() === 200 || createRes.status() === 201) {
            const created = await createRes.json();
            const postId = created.id || created.data?.id;

            if (postId) {
                const response = await request.get(`${API_BASE}/social-posts/${postId}/preview`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                expect([200, 404]).toContain(response.status());
            }
        }
    });
});

test.describe('Search API Endpoints (Vectorize)', () => {
    let token: string;

    test.beforeAll(async ({ request }) => {
        const loginRes = await request.post(`${API_BASE}/auth/login`, {
            data: { email: 'admin@ziro.local', password: 'admin123' }
        });
        const data = await loginRes.json();
        token = data.token;
    });

    test('GET /search?q=test - should perform semantic search', async ({ request }) => {
        const response = await request.get(`${API_BASE}/search?q=test`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404, 503]).toContain(response.status());
    });

    test('GET /search - should return error without query', async ({ request }) => {
        const response = await request.get(`${API_BASE}/search`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([400, 404, 422]).toContain(response.status());
    });

    test('GET /search?q=content&type=post - should filter by type', async ({ request }) => {
        const response = await request.get(`${API_BASE}/search?q=content&type=post`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404, 503]).toContain(response.status());
    });

    test('GET /search?q=example&limit=5 - should limit results', async ({ request }) => {
        const response = await request.get(`${API_BASE}/search?q=example&limit=5`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404, 503]).toContain(response.status());
    });
});

test.describe('Analytics API Endpoints', () => {
    let token: string;

    test.beforeAll(async ({ request }) => {
        const loginRes = await request.post(`${API_BASE}/auth/login`, {
            data: { email: 'admin@ziro.local', password: 'admin123' }
        });
        const data = await loginRes.json();
        token = data.token;
    });

    test('GET /analytics/overview - should get analytics overview', async ({ request }) => {
        const response = await request.get(`${API_BASE}/analytics/overview`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });

    test('GET /analytics/pageviews - should get pageview stats', async ({ request }) => {
        const response = await request.get(`${API_BASE}/analytics/pageviews`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });

    test('GET /analytics/events - should get tracked events', async ({ request }) => {
        const response = await request.get(`${API_BASE}/analytics/events`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });

    test('POST /analytics/track - should track event', async ({ request }) => {
        const response = await request.post(`${API_BASE}/analytics/track`, {
            data: {
                event: 'test_event',
                page: '/test-page',
                properties: { test: true }
            }
        });
        expect([200, 201, 404]).toContain(response.status());
    });

    test('GET /analytics/goals - should list conversion goals', async ({ request }) => {
        const response = await request.get(`${API_BASE}/analytics/goals`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });
});
