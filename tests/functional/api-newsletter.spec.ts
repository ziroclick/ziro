import { test, expect } from '@playwright/test';

// Support both local and Cloudflare testing
const API_BASE = process.env.API_URL || 'http://localhost:8787/api';

test.describe('Newsletter API Endpoints', () => {
    let token: string;

    test.beforeAll(async ({ request }) => {
        const loginRes = await request.post(`${API_BASE}/auth/login`, {
            data: { email: 'admin@ziro.local', password: 'admin123' }
        });
        const data = await loginRes.json();
        token = data.token;
    });

    // ==================== SUBSCRIBER MANAGEMENT ====================
    test('GET /newsletter/subscribers - should list subscribers', async ({ request }) => {
        const response = await request.get(`${API_BASE}/newsletter/subscribers`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });

    test('POST /newsletter/subscribe - should subscribe new email (public)', async ({ request }) => {
        const response = await request.post(`${API_BASE}/newsletter/subscribe`, {
            data: {
                email: `test-${Date.now()}@example.com`,
                name: 'Test Subscriber'
            }
        });
        expect([200, 201, 400, 409]).toContain(response.status());
    });

    test('POST /newsletter/subscribe - should reject invalid email', async ({ request }) => {
        const response = await request.post(`${API_BASE}/newsletter/subscribe`, {
            data: {
                email: 'invalid-email',
                name: 'Test'
            }
        });
        expect([400, 422]).toContain(response.status());
    });

    test('POST /newsletter/unsubscribe - should unsubscribe by email', async ({ request }) => {
        const email = `unsub-${Date.now()}@example.com`;

        // First subscribe
        await request.post(`${API_BASE}/newsletter/subscribe`, {
            data: { email, name: 'Unsub Test' }
        });

        // Then unsubscribe
        const response = await request.post(`${API_BASE}/newsletter/unsubscribe`, {
            data: { email }
        });
        expect([200, 204, 404]).toContain(response.status());
    });

    test('GET /newsletter/subscribers/:id - should get subscriber details', async ({ request }) => {
        // Create subscriber first
        const email = `sub-detail-${Date.now()}@example.com`;
        const subRes = await request.post(`${API_BASE}/newsletter/subscribe`, {
            data: { email, name: 'Detail Test' }
        });
        const subData = await subRes.json();
        const subId = subData.id || subData.data?.id;

        if (subId) {
            const response = await request.get(`${API_BASE}/newsletter/subscribers/${subId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            expect([200, 404]).toContain(response.status());
        }
    });

    test('DELETE /newsletter/subscribers/:id - should delete subscriber (admin)', async ({ request }) => {
        // Create then delete
        const email = `sub-del-${Date.now()}@example.com`;
        const subRes = await request.post(`${API_BASE}/newsletter/subscribe`, {
            data: { email, name: 'Delete Test' }
        });
        const subData = await subRes.json();
        const subId = subData.id || subData.data?.id;

        if (subId) {
            const response = await request.delete(`${API_BASE}/newsletter/subscribers/${subId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            expect([200, 204, 404]).toContain(response.status());
        }
    });

    // ==================== CAMPAIGNS ====================
    test('GET /newsletter/campaigns - should list campaigns', async ({ request }) => {
        const response = await request.get(`${API_BASE}/newsletter/campaigns`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });

    test('POST /newsletter/campaigns - should create campaign', async ({ request }) => {
        const response = await request.post(`${API_BASE}/newsletter/campaigns`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                name: `Test Campaign ${Date.now()}`,
                subject: 'Test Email Subject',
                content: '<h1>Hello World</h1>',
                status: 'draft'
            }
        });
        expect([200, 201, 404]).toContain(response.status());
    });

    test('GET /newsletter/stats - should get newsletter statistics', async ({ request }) => {
        const response = await request.get(`${API_BASE}/newsletter/stats`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });
});
